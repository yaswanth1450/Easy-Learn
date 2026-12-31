import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const questionSchema = z.object({
  lessonId: z.string().min(1),
  title: z.string().trim().min(3).max(200),
  body: z.string().trim().min(3).max(3000),
});

const answerSchema = z.object({
  questionId: z.string().min(1),
  body: z.string().trim().min(2).max(3000),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await req.json();

  if (raw.questionId) {
    const parsed = answerSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reply" }, { status: 400 });
    }
    const answer = await prisma.lessonAnswer.create({
      data: {
        questionId: parsed.data.questionId,
        userId: session.user.id,
        body: parsed.data.body,
      },
      include: { user: { select: { name: true, role: true } } },
    });
    return NextResponse.json({ answer }, { status: 201 });
  }

  const parsed = questionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid question" }, { status: 400 });
  }

  const question = await prisma.lessonQuestion.create({
    data: {
      lessonId: parsed.data.lessonId,
      userId: session.user.id,
      title: parsed.data.title,
      body: parsed.data.body,
    },
    include: {
      user: { select: { name: true, role: true } },
      answers: { include: { user: { select: { name: true, role: true } } } },
    },
  });

  return NextResponse.json({ question }, { status: 201 });
}
