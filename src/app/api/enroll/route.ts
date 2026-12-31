import { NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const enrollSchema = z.object({
  courseId: z.string().min(1),
  couponCode: z.string().trim().max(40).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = enrollSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const { courseId, couponCode } = parsed.data;
    const userId = session.user.id;

    const course = await prisma.course.findUnique({
      where: { id: courseId, status: "PUBLISHED" },
    });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
    if (existing) {
      return NextResponse.json({ enrollment: existing });
    }

    let finalPrice = course.isFree ? 0 : course.price;
    let appliedCouponId: string | null = null;
    let appliedCouponCode: string | null = null;

    if (couponCode && finalPrice > 0) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
      });

      const isExpired = coupon?.expiresAt && coupon.expiresAt < new Date();
      const isExhausted =
        coupon?.maxUses !== null &&
        coupon?.maxUses !== undefined &&
        coupon.usedCount >= coupon.maxUses;
      const wrongCourse = coupon?.courseId && coupon.courseId !== courseId;

      if (!coupon || !coupon.isActive || isExpired || isExhausted || wrongCourse) {
        return NextResponse.json(
          { error: "Invalid or expired coupon code." },
          { status: 400 }
        );
      }

      finalPrice = Math.max(
        0,
        Math.round(finalPrice * (1 - coupon.discountPercent / 100))
      );
      appliedCouponId = coupon.id;
      appliedCouponCode = coupon.code;
    }

    // If Stripe is configured and course is paid, create a Stripe Checkout Session
    if (finalPrice > 0 && process.env.STRIPE_SECRET_KEY) {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

      const checkoutSession = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        customer_email: session.user.email ?? undefined,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "inr",
              unit_amount: finalPrice,
              product_data: {
                name: course.title,
                description: course.subtitle ?? undefined,
              },
            },
          },
        ],
        metadata: {
          userId,
          courseId,
          couponCode: appliedCouponCode ?? "",
        },
        success_url: `${appUrl}/dashboard?enrolled=${course.slug}`,
        cancel_url: `${appUrl}/courses/${course.slug}`,
      });

      return NextResponse.json({ checkoutUrl: checkoutSession.url });
    }

    // Free course or mock checkout (when STRIPE_SECRET_KEY is not set)
    const enrollment = await prisma.$transaction(async (tx) => {
      if (appliedCouponId) {
        await tx.coupon.update({
          where: { id: appliedCouponId },
          data: { usedCount: { increment: 1 } },
        });
      }

      return tx.enrollment.create({
        data: {
          userId,
          courseId,
          pricePaid: finalPrice,
          couponCode: appliedCouponCode,
        },
      });
    });

    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    console.error("Enrollment error:", error);
    return NextResponse.json(
      { error: "Unable to complete enrollment." },
      { status: 500 }
    );
  }
}
