import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const submitQuizSchema = z.object({
  quizId: z.string().min(1),
  selectedOptions: z.array(z.number().int().min(0)),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = submitQuizSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
  }

  const { quizId, selectedOptions } = parsed.data;
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: { orderBy: { position: "asc" } },
      lesson: { include: { section: true } },
    },
  });

  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
  }

  const total = quiz.questions.length;
  let correctCount = 0;

  const breakdown = quiz.questions.map((q, idx) => {
    const chosen = selectedOptions[idx] ?? -1;
    const isCorrect = chosen === q.correctIndex;
    if (isCorrect) correctCount += 1;
    return {
      questionId: q.id,
      chosen,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const score = total > 0 ? Math.round((correctCount / total) * 100) : 100;
  const passed = score >= quiz.passingScore;

  const attempt = await prisma.quizAttempt.create({
    data: {
      userId: session.user.id,
      quizId: quiz.id,
      score,
      passed,
      selectedOption: selectedOptions,
    },
  });

  if (passed) {
    await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: { userId: session.user.id, lessonId: quiz.lessonId },
      },
      update: { isCompleted: true },
      create: {
        userId: session.user.id,
        lessonId: quiz.lessonId,
        isCompleted: true,
      },
    });
  }

  return NextResponse.json({
    attempt,
    score,
    passed,
    passingScore: quiz.passingScore,
    correctCount,
    total,
    breakdown,
  });
}
