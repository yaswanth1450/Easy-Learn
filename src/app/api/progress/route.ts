import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const progressSchema = z.object({
  lessonId: z.string().min(1),
  isCompleted: z.boolean().optional(),
  lastWatchedSecond: z.number().int().min(0).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = progressSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { lessonId, isCompleted, lastWatchedSecond } = parsed.data;
    const userId = session.user.id;

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { section: true },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const courseId = lesson.section.courseId;
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (!enrollment && !lesson.isFreePreview) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const progress = await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: {
        ...(isCompleted !== undefined ? { isCompleted } : {}),
        ...(lastWatchedSecond !== undefined ? { lastWatchedSecond } : {}),
      },
      create: {
        userId,
        lessonId,
        isCompleted: isCompleted ?? false,
        lastWatchedSecond: lastWatchedSecond ?? 0,
      },
    });

    // Check if user reached 100% completion and issue certificate automatically
    let certificateCode: string | null = null;
    if (enrollment && isCompleted) {
      const totalLessons = await prisma.lesson.count({
        where: { section: { courseId } },
      });
      const completedLessons = await prisma.lessonProgress.count({
        where: {
          userId,
          isCompleted: true,
          lesson: { section: { courseId } },
        },
      });

      if (totalLessons > 0 && completedLessons >= totalLessons) {
        const existingCert = await prisma.certificate.findUnique({
          where: { userId_courseId: { userId, courseId } },
        });
        if (existingCert) {
          certificateCode = existingCert.verificationCode;
        } else {
          const code = `EL-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
          const cert = await prisma.certificate.create({
            data: { userId, courseId, verificationCode: code },
          });
          certificateCode = cert.verificationCode;
        }
      }
    }

    return NextResponse.json({ progress, certificateCode });
  } catch (error) {
    console.error("Progress update error:", error);
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 });
  }
}
