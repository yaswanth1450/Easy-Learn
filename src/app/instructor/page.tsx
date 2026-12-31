import { redirect } from "next/navigation";
import { BookOpen, IndianRupee, Star, Users } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { InstructorCourseBuilder } from "@/components/instructor/course-builder";
import { formatPrice } from "@/lib/utils";

export const metadata = {
  title: "Instructor Studio",
};

export default async function InstructorPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/instructor");
  }
  if (!["INSTRUCTOR", "ADMIN"].includes(session.user.role)) {
    redirect("/dashboard");
  }

  const [courses, categories] = await Promise.all([
    prisma.course.findMany({
      where:
        session.user.role === "ADMIN"
          ? {}
          : { instructorId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { name: true } },
        enrollments: { select: { pricePaid: true } },
        reviews: { select: { rating: true } },
        _count: { select: { enrollments: true } },
        sections: {
          orderBy: { position: "asc" },
          include: {
            lessons: {
              orderBy: { position: "asc" },
              select: { id: true, title: true, type: true, isFreePreview: true },
            },
          },
        },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const totalStudents = courses.reduce((sum, c) => sum + c._count.enrollments, 0);
  const totalRevenue = courses.reduce(
    (sum, c) => sum + c.enrollments.reduce((s, e) => s + e.pricePaid, 0),
    0
  );
  const allRatings = courses.flatMap((c) => c.reviews.map((r) => r.rating));
  const avgRating =
    allRatings.length > 0
      ? (allRatings.reduce((a, b) => a + b, 0) / allRatings.length).toFixed(1)
      : "—";
  const activeCourses = courses.filter((c) => c.status === "PUBLISHED").length;

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Instructor Studio</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create courses, structure your curriculum, and monitor student performance.
        </p>
      </div>

      {/* Analytics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{totalStudents}</div>
              <div className="text-xs text-muted-foreground">Total Students</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <IndianRupee className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">
                {totalRevenue === 0 ? "₹0" : formatPrice(totalRevenue)}
              </div>
              <div className="text-xs text-muted-foreground">Total Revenue</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Star className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{avgRating}</div>
              <div className="text-xs text-muted-foreground">Average Rating</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{activeCourses}</div>
              <div className="text-xs text-muted-foreground">Published Courses</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <InstructorCourseBuilder
        categories={categories}
        initialCourses={courses}
      />
    </main>
  );
}
