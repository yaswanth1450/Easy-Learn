import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const updateCourseSchema = z.object({
  courseId: z.string().min(1),
  status: z.enum(["DRAFT", "PENDING_REVIEW", "PUBLISHED", "ARCHIVED"]).optional(),
  isFeatured: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = updateCourseSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { courseId, status, isFeatured } = parsed.data;
  const course = await prisma.course.update({
    where: { id: courseId },
    data: {
      ...(status !== undefined ? { status } : {}),
      ...(isFeatured !== undefined ? { isFeatured } : {}),
    },
  });

  return NextResponse.json({ course });
}
