import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CoursePlayer } from "@/components/learn/course-player";

export default async function LearnLessonPage({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonId: string }>;
}) {
  const { courseSlug, lessonId } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/learn/${courseSlug}/${lessonId}`);
  }

  const userId = session.user.id;

  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: {
      sections: {
        orderBy: { position: "asc" },
        include: {
          lessons: {
            orderBy: { position: "asc" },
            include: {
              resources: true,
              quiz: {
                include: {
                  questions: { orderBy: { position: "asc" } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!course) {
    notFound();
  }

  const allLessons = course.sections.flatMap((s) => s.lessons);
  const currentIdx = allLessons.findIndex((l) => l.id === lessonId);
  const currentLesson = allLessons[currentIdx];

  if (!currentLesson) {
    notFound();
  }

  // Server-side enrollment verification before serving paid lesson content
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } },
  });

  const isCourseOwnerOrAdmin =
    course.instructorId === userId || session.user.role === "ADMIN";

  if (!enrollment && !currentLesson.isFreePreview && !isCourseOwnerOrAdmin) {
    redirect(`/courses/${course.slug}`);
  }

  const [progressRows, notes, questions] = await Promise.all([
    prisma.lessonProgress.findMany({
      where: {
        userId,
        lessonId: { in: allLessons.map((l) => l.id) },
      },
    }),
    prisma.note.findMany({
      where: { userId, lessonId: currentLesson.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.lessonQuestion.findMany({
      where: { lessonId: currentLesson.id },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, role: true } },
        answers: {
          orderBy: { createdAt: "asc" },
          include: { user: { select: { name: true, role: true } } },
        },
      },
    }),
  ]);

  const completedLessonIds = progressRows
    .filter((p) => p.isCompleted)
    .map((p) => p.lessonId);
  const currentProgress = progressRows.find(
    (p) => p.lessonId === currentLesson.id
  );
  const nextLessonId = allLessons[currentIdx + 1]?.id ?? null;

  return (
    <CoursePlayer
      course={{ id: course.id, title: course.title, slug: course.slug }}
      sections={course.sections.map((s) => ({
        id: s.id,
        title: s.title,
        lessons: s.lessons.map((l) => ({
          id: l.id,
          title: l.title,
          type: l.type,
          duration: l.duration,
          isFreePreview: l.isFreePreview,
        })),
      }))}
      currentLesson={{
        id: currentLesson.id,
        title: currentLesson.title,
        type: currentLesson.type,
        content: currentLesson.content,
        videoUrl: currentLesson.videoUrl,
        duration: currentLesson.duration,
        resources: currentLesson.resources,
        quiz: currentLesson.quiz
          ? {
              id: currentLesson.quiz.id,
              title: currentLesson.quiz.title,
              description: currentLesson.quiz.description,
              passingScore: currentLesson.quiz.passingScore,
              questions: currentLesson.quiz.questions.map((q) => ({
                id: q.id,
                questionText: q.questionText,
                options: Array.isArray(q.options)
                  ? q.options.map((o) => String(o))
                  : [],
              })),
            }
          : null,
      }}
      completedLessonIds={completedLessonIds}
      lastWatchedSecond={currentProgress?.lastWatchedSecond ?? 0}
      initialNotes={notes.map((n) => ({
        id: n.id,
        timestamp: n.timestamp,
        content: n.content,
      }))}
      initialQuestions={questions}
      nextLessonId={nextLessonId}
    />
  );
}
