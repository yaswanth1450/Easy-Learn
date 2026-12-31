import { notFound } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  Lock,
  PlayCircle,
  Star,
  Users,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCourseBySlug } from "@/lib/courses-data";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnrollCard } from "@/components/courses/enroll-card";
import { formatDuration } from "@/lib/utils";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [course, session] = await Promise.all([getCourseBySlug(slug), auth()]);

  if (!course) {
    notFound();
  }

  let isEnrolled = false;
  let isWishlisted = false;

  if (session?.user?.id && !course.isFallback) {
    try {
      const [enrollment, wishlist] = await Promise.all([
        prisma.enrollment.findUnique({
          where: {
            userId_courseId: { userId: session.user.id, courseId: course.id },
          },
        }),
        prisma.wishlist.findUnique({
          where: {
            userId_courseId: { userId: session.user.id, courseId: course.id },
          },
        }),
      ]);
      isEnrolled = Boolean(enrollment);
      isWishlisted = Boolean(wishlist);
    } catch {
      // Ignore DB lookup if offline
    }
  }

  const allLessons = course.sections.flatMap((s) => s.lessons);
  const firstLessonId = allLessons[0]?.id;
  const totalDuration = allLessons.reduce((sum, l) => sum + l.duration, 0);
  const reviewCount = course.reviews.length;
  const avgRating =
    reviewCount > 0
      ? Number(
          (
            course.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
          ).toFixed(1)
        )
      : 4.8;

  return (
    <main>
      {/* Course Header Banner */}
      <section className="border-b border-border bg-slate-900 text-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/courses?category=${course.category.slug}`}>
                <Badge variant="default">{course.category.name}</Badge>
              </Link>
              <Badge variant="secondary" className="capitalize">
                {course.level.toLowerCase()}
              </Badge>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {course.title}
            </h1>
            {course.subtitle && (
              <p className="text-base text-slate-300">{course.subtitle}</p>
            )}

            <div className="flex flex-wrap items-center gap-5 pt-2 text-sm text-slate-300">
              <span className="flex items-center gap-1 font-semibold text-amber-400">
                <Star className="h-4 w-4 fill-current" />
                {avgRating} ({reviewCount} reviews)
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                {course._count.enrollments.toLocaleString()} students
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {formatDuration(totalDuration)}
              </span>
              <span>
                Instructor:{" "}
                <strong className="text-white">
                  {course.instructor.name ?? "Instructor"}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Sidebar */}
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-8 lg:col-span-2">
          {/* Promo Video / Thumbnail Preview */}
          {course.promoVideoUrl ? (
            <div className="overflow-hidden rounded-xl border border-border bg-black shadow-sm">
              <iframe
                src={course.promoVideoUrl}
                title={`${course.title} preview`}
                className="aspect-video w-full"
                allowFullScreen
              />
            </div>
          ) : course.thumbnailUrl ? (
            <div className="overflow-hidden rounded-xl border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="aspect-video w-full object-cover"
              />
            </div>
          ) : null}

          {/* What You'll Learn */}
          {course.whatYouWillLearn.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>What you&apos;ll learn</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {course.whatYouWillLearn.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Description */}
          <div>
            <h2 className="mb-3 text-xl font-bold">Course Description</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {course.description}
            </p>
          </div>

          {/* Expandable Curriculum Syllabus */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Course Curriculum</h2>
              <span className="text-xs text-muted-foreground">
                {course.sections.length} sections • {allLessons.length} lessons
              </span>
            </div>

            <div className="space-y-3">
              {course.sections.map((section, idx) => (
                <details
                  key={section.id}
                  open={idx === 0}
                  className="rounded-xl border border-border bg-card"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-semibold">
                    <span>
                      Section {idx + 1}: {section.title}
                    </span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {section.lessons.length} lessons
                    </span>
                  </summary>
                  <ul className="divide-y divide-border border-t border-border">
                    {section.lessons.map((lesson) => {
                      const Icon =
                        lesson.type === "VIDEO"
                          ? PlayCircle
                          : lesson.type === "QUIZ"
                          ? HelpCircle
                          : FileText;

                      const canAccess = isEnrolled || lesson.isFreePreview;

                      return (
                        <li
                          key={lesson.id}
                          className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className="h-4 w-4 shrink-0 text-primary" />
                            <span>{lesson.title}</span>
                            {lesson.isFreePreview && !isEnrolled && (
                              <Badge variant="success" className="text-[10px]">
                                Free Preview
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span>{formatDuration(lesson.duration)}</span>
                            {canAccess && !course.isFallback ? (
                              <Link
                                href={`/learn/${course.slug}/${lesson.id}`}
                                className="font-medium text-primary hover:underline"
                              >
                                {isEnrolled ? "Open" : "Preview"}
                              </Link>
                            ) : (
                              <Lock className="h-3.5 w-3.5" />
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              ))}
            </div>
          </div>

          {/* Instructor Bio */}
          <Card>
            <CardHeader>
              <CardTitle>Instructor</CardTitle>
            </CardHeader>
            <CardContent className="flex items-start gap-4">
              {course.instructor.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={course.instructor.image}
                  alt={course.instructor.name ?? "Instructor"}
                  className="h-14 w-14 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <BookOpen className="h-6 w-6" />
                </div>
              )}
              <div>
                <h3 className="font-semibold">
                  {course.instructor.name ?? "Easy Learn Instructor"}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {course.instructor.bio ??
                    "Experienced practitioner passionate about clear, hands-on education."}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Student Reviews */}
          <div>
            <h2 className="mb-4 text-xl font-bold">
              Student Reviews ({reviewCount})
            </h2>
            {course.reviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No reviews yet. Be the first student to review this course!
              </p>
            ) : (
              <div className="space-y-4">
                {course.reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">
                          {review.user.name ?? "Learner"}
                        </span>
                        <span className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </span>
                      </div>
                      {review.comment && (
                        <p className="mt-2 text-sm text-muted-foreground">
                          {review.comment}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Sidebar */}
        <div>
          <EnrollCard
            courseId={course.id}
            courseSlug={course.slug}
            firstLessonId={firstLessonId}
            price={course.price}
            isFree={course.isFree}
            isEnrolled={isEnrolled}
            isWishlisted={isWishlisted}
            lessonCount={allLessons.length}
            totalDuration={totalDuration}
            isFallback={course.isFallback}
          />
        </div>
      </section>
    </main>
  );
}
