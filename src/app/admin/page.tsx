import { redirect } from "next/navigation";
import { BookOpen, IndianRupee, ShieldCheck, Users } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { AdminConsole } from "@/components/admin/admin-console";
import { formatPrice } from "@/lib/utils";

export const metadata = {
  title: "Admin Panel",
};

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [users, courses, categories, enrollments] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    }),
    prisma.course.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        instructor: { select: { name: true } },
        category: { select: { name: true } },
        _count: { select: { enrollments: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { courses: true } } },
    }),
    prisma.enrollment.findMany({ select: { pricePaid: true } }),
  ]);

  const totalRevenue = enrollments.reduce((sum, e) => sum + e.pricePaid, 0);
  const pendingReview = courses.filter((c) => c.status === "PENDING_REVIEW").length;

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Console</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage platform users, approve courses, curate featured content, and monitor revenue.
        </p>
      </div>

      {/* Platform Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{users.length}</div>
              <div className="text-xs text-muted-foreground">Total Users</div>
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
              <div className="text-xs text-muted-foreground">Platform Revenue</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{enrollments.length}</div>
              <div className="text-xs text-muted-foreground">Total Enrollments</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{pendingReview}</div>
              <div className="text-xs text-muted-foreground">Pending Approvals</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <AdminConsole
        initialUsers={users.map((u) => ({
          ...u,
          createdAt: u.createdAt.toISOString(),
        }))}
        initialCourses={courses.map((c) => ({
          id: c.id,
          title: c.title,
          slug: c.slug,
          status: c.status,
          isFeatured: c.isFeatured,
          instructorName: c.instructor.name ?? "Instructor",
          categoryName: c.category.name,
          enrollmentsCount: c._count.enrollments,
        }))}
        initialCategories={categories.map((cat) => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          courseCount: cat._count.courses,
        }))}
      />
    </main>
  );
}
