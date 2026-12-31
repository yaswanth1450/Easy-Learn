import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CourseCard } from "@/components/courses/course-card";
import { getCategories, getPublishedCourses } from "@/lib/courses-data";

export const metadata = {
  title: "Course Catalog",
  description: "Search and filter expert-led tech, coding, and design courses on Easy Learn.",
};

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    level?: string;
    price?: string;
    rating?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;
  const [categories, courses] = await Promise.all([
    getCategories(),
    getPublishedCourses(params),
  ]);

  const hasFilters = Boolean(
    params.q || params.category || params.level || params.price || params.rating
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Course Catalog</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Discover {courses.length} {courses.length === 1 ? "course" : "courses"} tailored
          to your skill level and goals.
        </p>
      </div>

      {/* Filter Bar */}
      <form
        action="/courses"
        method="GET"
        className="mb-8 rounded-xl border border-border bg-card p-4 shadow-sm"
      >
        <div className="grid gap-3 md:grid-cols-6">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              name="q"
              defaultValue={params.q ?? ""}
              placeholder="Search titles or topics..."
              className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <select
            name="category"
            defaultValue={params.category ?? ""}
            aria-label="Filter by category"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            name="level"
            defaultValue={params.level ?? ""}
            aria-label="Filter by level"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">All Levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>

          <select
            name="price"
            defaultValue={params.price ?? ""}
            aria-label="Filter by price"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">All Prices</option>
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </select>

          <select
            name="sort"
            defaultValue={params.sort ?? "popular"}
            aria-label="Sort courses"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="popular">Most Popular</option>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="flex items-center gap-1 font-medium text-muted-foreground">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Min Rating:
            </span>
            {["", "4.5", "4.8"].map((r) => (
              <label key={r || "any"} className="cursor-pointer">
                <input
                  type="radio"
                  name="rating"
                  value={r}
                  defaultChecked={(params.rating ?? "") === r}
                  className="mr-1 accent-primary"
                />
                {r ? `${r}+ ★` : "Any"}
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {hasFilters && (
              <Link href="/courses">
                <Button type="button" variant="ghost" size="sm" className="gap-1">
                  <X className="h-3.5 w-3.5" />
                  Clear
                </Button>
              </Link>
            )}
            <Button type="submit" size="sm">
              Apply Filters
            </Button>
          </div>
        </div>
      </form>

      {/* Active Filter Chips */}
      {hasFilters && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {params.q && <Badge variant="secondary">Search: &ldquo;{params.q}&rdquo;</Badge>}
          {params.category && <Badge variant="secondary">Category: {params.category}</Badge>}
          {params.level && <Badge variant="secondary">Level: {params.level}</Badge>}
          {params.price && <Badge variant="secondary">Price: {params.price}</Badge>}
          {params.rating && <Badge variant="secondary">Rating: {params.rating}+ ★</Badge>}
        </div>
      )}

      {/* Course Grid */}
      {courses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
          <h2 className="text-lg font-semibold">No courses match your filters</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Try broadening your search terms or clearing active filters.
          </p>
          <Link href="/courses" className="mt-4 inline-block">
            <Button variant="outline">Reset Catalog</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </main>
  );
}
