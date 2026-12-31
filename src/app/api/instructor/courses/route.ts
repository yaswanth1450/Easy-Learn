import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createCourseSchema = z.object({
  title: z.string().trim().min(4).max(160),
  subtitle: z.string().trim().max(240).optional(),
  description: z.string().trim().min(10).max(5000),
  categoryId: z.string().min(1),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  price: z.number().int().min(0).default(0),
  thumbnailUrl: z.string().url().optional().or(z.literal("")),
});

const patchCourseSchema = z.object({
  courseId: z.string().min(1),
  action: z.enum(["STATUS", "ADD_SECTION", "ADD_LESSON"]),
  status: z.enum(["DRAFT", "PENDING_REVIEW", "PUBLISHED", "ARCHIVED"]).optional(),
  sectionTitle: z.string().trim().min(2).max(160).optional(),
  sectionId: z.string().optional(),
  lessonTitle: z.string().trim().min(2).max(160).optional(),
  lessonType: z.enum(["VIDEO", "ARTICLE", "QUIZ"]).optional(),
  videoUrl: z.string().optional(),
  content: z.string().optional(),
  duration: z.number().int().min(0).optional(),
  isFreePreview: z.boolean().optional(),
});

function slugify(input: string) {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "") +
    "-" +
    Math.random().toString(36).slice(2, 6)
  );
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id || !["INSTRUCTOR", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = createCourseSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid course data" },
      { status: 400 }
    );
  }

  const { title, subtitle, description, categoryId, level, price, thumbnailUrl } =
    parsed.data;

  const course = await prisma.course.create({
    data: {
      title,
      slug: slugify(title),
      subtitle: subtitle || null,
      description,
      categoryId,
      level,
      price,
      isFree: price === 0,
      thumbnailUrl: thumbnailUrl || null,
      status: "DRAFT",
      instructorId: session.user.id,
    },
    include: {
      category: true,
      sections: { include: { lessons: true } },
    },
  });

  return NextResponse.json({ course }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id || !["INSTRUCTOR", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = patchCourseSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const data = parsed.data;
  const course = await prisma.course.findUnique({
    where: { id: data.courseId },
    include: { sections: { include: { lessons: true } } },
  });

  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  if (course.instructorId !== session.user.id && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (data.action === "STATUS" && data.status) {
    if (data.status === "PUBLISHED" || data.status === "PENDING_REVIEW") {
      const lessonCount = course.sections.reduce(
        (sum, s) => sum + s.lessons.length,
        0
      );
      if (lessonCount === 0) {
        return NextResponse.json(
          { error: "Add at least one section and lesson before publishing." },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.course.update({
      where: { id: course.id },
      data: { status: data.status },
    });
    return NextResponse.json({ course: updated });
  }

  if (data.action === "ADD_SECTION" && data.sectionTitle) {
    const section = await prisma.section.create({
      data: {
        courseId: course.id,
        title: data.sectionTitle,
        position: course.sections.length + 1,
      },
      include: { lessons: true },
    });
    return NextResponse.json({ section }, { status: 201 });
  }

  if (data.action === "ADD_LESSON" && data.sectionId && data.lessonTitle) {
    const existingCount = await prisma.lesson.count({
      where: { sectionId: data.sectionId },
    });
    const lesson = await prisma.lesson.create({
      data: {
        sectionId: data.sectionId,
        title: data.lessonTitle,
        type: data.lessonType ?? "VIDEO",
        videoUrl: data.videoUrl || null,
        content: data.content || null,
        duration: data.duration ?? 300,
        isFreePreview: data.isFreePreview ?? false,
        position: existingCount + 1,
      },
    });
    return NextResponse.json({ lesson }, { status: 201 });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
