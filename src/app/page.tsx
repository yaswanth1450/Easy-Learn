import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Cloud,
  Code2,
  Palette,
  PlayCircle,
  Search,
  Shield,
  Smartphone,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CourseCard } from "@/components/courses/course-card";
import { getCategories, getPublishedCourses } from "@/lib/courses-data";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Code2,
  Brain,
  Cloud,
  Palette,
  Smartphone,
  Shield,
};

const TESTIMONIALS = [
  {
    name: "Priya Nair",
    role: "Frontend Engineer",
    quote:
      "The Next.js & TypeScript course helped me ship my first full-stack product and land a senior role within two months.",
  },
  {
    name: "Daniel Kim",
    role: "Data Analyst",
    quote:
      "Timestamped notes and instant-feedback quizzes kept me consistent every evening. Easily the cleanest learning UX I've used.",
  },
  {
    name: "Elena Rostova",
    role: "DevOps Engineer",
    quote:
      "From multi-stage Dockerfiles to Kubernetes rollouts, the curriculum skips the fluff and focuses on real production patterns.",
  },
];

const FAQS = [
  {
    q: "Do I get lifetime access to enrolled courses?",
    a: "Yes. Once you enroll in a free or paid course, you keep unlimited access to all videos, articles, downloadable resources, and future updates.",
  },
  {
    q: "How do verified certificates work?",
    a: "Upon reaching 100% lesson completion and passing required section quizzes, Easy Learn generates a downloadable certificate with a unique verification code.",
  },
  {
    q: "Can I become an instructor on Easy Learn?",
    a: "Absolutely! Register with the Instructor role to access the Instructor Studio, build structured curriculums, publish courses, and track student analytics.",
  },
  {
    q: "Are discount coupons supported?",
    a: "Yes. Enter any active coupon code (such as WELCOME20) on a paid course page during checkout to apply your discount automatically.",
  },
];

export default async function HomePage() {
  const [categories, featuredCourses] = await Promise.all([
    getCategories(),
    getPublishedCourses({ featuredOnly: true }),
  ]);

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-accent/60 via-background to-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-4 gap-1.5 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Learn in-demand tech & career skills at your own pace
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Master Modern Skills with{" "}
              <span className="text-primary">Easy Learn</span>
            </h1>
            <p className="mt-5 text-base text-muted-foreground sm:text-lg">
              Hands-on video courses, interactive quizzes, timestamped notes, and
              verifiable certificates—built for focused, distraction-free learning.
            </p>

            {/* Hero Search Bar */}
            <form
              action="/courses"
              method="GET"
              className="mx-auto mt-8 flex max-w-xl flex-col gap-2 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  name="q"
                  placeholder="What do you want to learn? (e.g., Next.js, Python, Docker)"
                  className="h-12 w-full rounded-xl border border-input bg-card pl-10 pr-4 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 rounded-xl px-6">
                Search
              </Button>
            </form>

            {/* Primary CTAs */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link href="/courses">
                <Button size="lg" className="gap-2">
                  Explore Courses
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline">
                  Become an Instructor
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Stats */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            { icon: Users, value: "25,000+", label: "Active Learners" },
            { icon: BookOpen, value: "120+", label: "Expert Courses" },
            { icon: PlayCircle, value: "1,800+", label: "HD Video Lessons" },
            { icon: Award, value: "98%", label: "Completion Satisfaction" },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xl font-bold sm:text-2xl">{stat.value}</div>
                <div className="text-xs text-muted-foreground sm:text-sm">
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Explore Top Categories
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Structured learning paths across software engineering, AI, cloud, and design.
            </p>
          </div>
          <Link
            href="/courses"
            className="text-sm font-medium text-primary hover:underline"
          >
            View all courses →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const Icon = (cat.icon && ICON_MAP[cat.icon]) || BookOpen;
            return (
              <Link key={cat.id} href={`/courses?category=${cat.slug}`}>
                <Card className="h-full transition-colors hover:border-primary/40 hover:bg-accent/30">
                  <CardContent className="flex items-start gap-4 p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground">{cat.name}</h3>
                      {cat.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {cat.description}
                        </p>
                      )}
                      <p className="mt-2 text-xs font-medium text-primary">
                        {cat.courseCount} {cat.courseCount === 1 ? "course" : "courses"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Trending / Top-Rated Courses */}
      <section className="border-y border-border bg-muted/30 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Trending & Top-Rated Courses
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Handpicked by our curriculum team for hands-on depth and clarity.
              </p>
            </div>
            <Link href="/courses">
              <Button variant="outline" size="sm">
                Browse Catalog
              </Button>
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.slice(0, 4).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      </section>

      {/* Student Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Loved by Learners Worldwide
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Real outcomes from students building careers with Easy Learn.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <Card key={t.name}>
              <CardContent className="flex h-full flex-col p-6">
                <div className="mb-3 flex gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="flex-1 text-sm leading-relaxed text-foreground">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-5 flex items-center gap-2 border-t border-border pt-4">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="border-t border-border bg-muted/30 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-xl border border-border bg-card p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-foreground">
                  <span>{faq.q}</span>
                  <span className="ml-4 text-primary transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
