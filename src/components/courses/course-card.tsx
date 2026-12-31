import Link from "next/link";
import { Clock, Star, Users, BookOpen } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDuration, formatPrice } from "@/lib/utils";
import type { CourseSummary } from "@/lib/courses-data";

export function CourseCard({ course }: { course: CourseSummary }) {
  return (
    <Link href={`/courses/${course.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
        <div className="relative aspect-video w-full overflow-hidden bg-muted">
          {course.thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={course.thumbnailUrl}
              alt={course.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-accent text-accent-foreground">
              <BookOpen className="h-10 w-10 opacity-60" />
            </div>
          )}
          <div className="absolute left-3 top-3 flex gap-1.5">
            <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm">
              {course.category.name}
            </Badge>
          </div>
          {course.isFree && (
            <Badge variant="success" className="absolute right-3 top-3">
              Free
            </Badge>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col p-5">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium capitalize">
              {course.level.toLowerCase()}
            </span>
            <span className="flex items-center gap-1 font-medium text-amber-500">
              <Star className="h-3.5 w-3.5 fill-current" />
              {course.rating.toFixed(1)}
              <span className="text-muted-foreground">({course.reviewCount})</span>
            </span>
          </div>

          <h3 className="line-clamp-2 text-base font-semibold leading-snug group-hover:text-primary">
            {course.title}
          </h3>
          <p className="mt-1.5 text-xs text-muted-foreground">
            By {course.instructor.name}
          </p>

          <div className="mt-auto flex items-center gap-4 pt-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {course.studentCount.toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(course.totalDuration)}
            </span>
          </div>
        </CardContent>

        <CardFooter className="flex items-center justify-between border-t border-border px-5 py-3.5">
          <span className="text-lg font-bold text-foreground">
            {course.isFree ? "Free" : formatPrice(course.price)}
          </span>
          <span className="text-xs font-medium text-primary group-hover:underline">
            View Course →
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
