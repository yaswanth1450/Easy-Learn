import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Heart,
  PlayCircle,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Student Dashboard",
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const userId = session.user.id;

  const [enrollments, wishlists, certificates, completedProgress] =
    await Promise.all([
      prisma.enrollment.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: {
          course: {
            include: {
              category: true,
              instructor: { select: { name: true } },
              sections: {
                orderBy: { position: "asc" },
                include: {
                  lessons: {
                    orderBy: { position: "asc" },
                    select: { id: true, title: true },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.wishlist.findMany({
        where: { userId },
        include: {
          course: {
            include: { category: true, instructor: { select: { name: true } } },
          },
        },
      }),
      prisma.certificate.findMany({
        where: { userId },
        orderBy: { issuedAt: "desc" },
        include: {
          course: { select: { title: true, slug: true } },
        },
      }),
      prisma.lessonProgress.findMany({
        where: { userId, isCompleted: true },
        select: { lessonId: true },
      }),
    ]);

  const completedSet = new Set(completedProgress.map((p) => p.lessonId));

  const enriched = enrollments.map((e) => {
    const allLessons = e.course.sections.flatMap((s) => s.lessons);
    const total = allLessons.length;
    const completed = allLessons.filter((l) => completedSet.has(l.id)).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    const nextLesson =
      allLessons.find((l) => !completedSet.has(l.id)) ?? allLessons[0];
    return {
      ...e,
      totalLessons: total,
      completedLessons: completed,
      percent,
      nextLessonId: nextLesson?.id,
    };
  });

  const inProgress = enriched.filter((e) => e.percent < 100);
  const completedCourses = enriched.filter((e) => e.percent === 100);

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {session.user.name ?? "Learner"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your progress, resume lessons, and download your certificates.
          </p>
        </div>
        <Link href="/courses">
          <Button>Explore More Courses</Button>
        </Link>
      </div>

      {/* Summary Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{enrollments.length}</div>
              <div className="text-xs text-muted-foreground">Enrolled Courses</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{completedCourses.length}</div>
              <div className="text-xs text-muted-foreground">Completed</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{certificates.length}</div>
              <div className="text-xs text-muted-foreground">Certificates</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{wishlists.length}</div>
              <div className="text-xs text-muted-foreground">Wishlisted</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Continue Learning */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Continue Learning</h2>
        {inProgress.length === 0 && completedCourses.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-sm text-muted-foreground">
                You haven&apos;t enrolled in any courses yet.
              </p>
              <Link href="/courses" className="mt-4 inline-block">
                <Button>Browse Course Catalog</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {enriched.map((item) => (
              <Card key={item.id} className="flex flex-col overflow-hidden">
                {item.course.thumbnailUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.course.thumbnailUrl}
                    alt={item.course.title}
                    className="aspect-video w-full object-cover"
                  />
                )}
                <CardContent className="flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <Badge variant="secondary">{item.course.category.name}</Badge>
                    {item.percent === 100 && (
                      <Badge variant="success">Completed</Badge>
                    )}
                  </div>
                  <h3 className="font-semibold leading-snug">{item.course.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    By {item.course.instructor.name ?? "Instructor"}
                  </p>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">
                        {item.completedLessons} of {item.totalLessons} lessons
                      </span>
                      <span className="font-semibold text-primary">
                        {item.percent}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    {item.nextLessonId ? (
                      <Link
                        href={`/learn/${item.course.slug}/${item.nextLessonId}`}
                        className="block"
                      >
                        <Button className="w-full gap-2" size="sm">
                          <PlayCircle className="h-4 w-4" />
                          {item.percent === 100 ? "Review Course" : "Resume Lesson"}
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/courses/${item.course.slug}`} className="block">
                        <Button variant="outline" className="w-full" size="sm">
                          Open Course
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Earned Certificates */}
      {certificates.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold">Earned Certificates</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {certificates.map((cert) => (
              <Card key={cert.id}>
                <CardHeader className="flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle className="text-base">{cert.course.title}</CardTitle>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Verification ID: <code>{cert.verificationCode}</code> • Issued{" "}
                      {cert.issuedAt.toLocaleDateString()}
                    </p>
                  </div>
                  <Link href={`/certificates/${cert.verificationCode}`}>
                    <Button size="sm" variant="outline" className="gap-1.5">
                      <Award className="h-4 w-4 text-primary" />
                      View PDF
                    </Button>
                  </Link>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Wishlisted Courses */}
      {wishlists.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold">Bookmarked / Wishlisted</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wishlists.map((w) => (
              <Link key={w.id} href={`/courses/${w.course.slug}`}>
                <Card className="transition-colors hover:border-primary/40">
                  <CardContent className="p-5">
                    <Badge variant="secondary" className="mb-2">
                      {w.course.category.name}
                    </Badge>
                    <h3 className="font-semibold">{w.course.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      By {w.course.instructor.name ?? "Instructor"}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
