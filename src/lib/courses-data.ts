import { prisma } from "@/lib/prisma";
import type { CourseLevel } from "@prisma/client";

export interface CourseSummary {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string;
  whatYouWillLearn: string[];
  price: number;
  isFree: boolean;
  level: CourseLevel;
  thumbnailUrl: string | null;
  promoVideoUrl: string | null;
  isFeatured: boolean;
  instructor: {
    id: string;
    name: string;
    bio: string | null;
    image: string | null;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  rating: number;
  reviewCount: number;
  studentCount: number;
  totalDuration: number;
  lessonCount: number;
  createdAt: Date;
}

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  courseCount: number;
}

const FALLBACK_CATEGORIES: CategorySummary[] = [
  { id: "cat-1", name: "Web Development", slug: "web-development", description: "Next.js, React, TypeScript & APIs", icon: "Code2", courseCount: 24 },
  { id: "cat-2", name: "Data Science & AI", slug: "data-science-ai", description: "Python, Machine Learning & LLMs", icon: "Brain", courseCount: 18 },
  { id: "cat-3", name: "Cloud & DevOps", slug: "cloud-devops", description: "Docker, Kubernetes, AWS & CI/CD", icon: "Cloud", courseCount: 14 },
  { id: "cat-4", name: "UI/UX Design", slug: "ui-ux-design", description: "Design Systems, Figma & Accessibility", icon: "Palette", courseCount: 12 },
  { id: "cat-5", name: "Mobile Development", slug: "mobile-development", description: "React Native & Flutter Apps", icon: "Smartphone", courseCount: 9 },
  { id: "cat-6", name: "Cybersecurity", slug: "cybersecurity", description: "AppSec, OWASP & Cloud Security", icon: "Shield", courseCount: 11 },
];

const FALLBACK_COURSES: CourseSummary[] = [
  {
    id: "demo-1",
    title: "Full-Stack Next.js 15 & TypeScript Mastery",
    slug: "fullstack-nextjs-typescript-mastery",
    subtitle: "Build production-ready web apps with App Router, Prisma, Tailwind CSS, and Auth.js.",
    description:
      "Go from fundamentals to deploying scalable full-stack applications with Next.js App Router. Master Server Components, Server Actions, MySQL with Prisma ORM, authentication, payments, and performance optimization.",
    whatYouWillLearn: [
      "Architect scalable Next.js App Router applications with TypeScript",
      "Design normalized MySQL schemas with Prisma ORM",
      "Implement secure role-based authentication and server-side validation",
      "Deploy and optimize full-stack apps with caching and streaming",
    ],
    price: 149900,
    isFree: false,
    level: "INTERMEDIATE",
    thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
    promoVideoUrl: "https://www.youtube.com/embed/Sklc_fQBmcs",
    isFeatured: true,
    instructor: {
      id: "inst-1",
      name: "Sarah Chen",
      bio: "Staff Frontend Engineer & Educator with 10+ years building React, Next.js, and TypeScript production apps.",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
    },
    category: { id: "cat-1", name: "Web Development", slug: "web-development" },
    rating: 4.9,
    reviewCount: 412,
    studentCount: 3840,
    totalDuration: 18600,
    lessonCount: 42,
    createdAt: new Date("2026-10-15"),
  },
  {
    id: "demo-2",
    title: "Python for Data Science & Applied AI",
    slug: "python-for-data-science-and-ai",
    subtitle: "Master Python, Pandas, NumPy, and practical machine learning pipelines from scratch.",
    description:
      "A hands-on, beginner-friendly introduction to Python programming for data analysis and machine learning. Build real-world notebooks, clean messy datasets, visualize insights, and train predictive models.",
    whatYouWillLearn: [
      "Write clean, idiomatic Python for data manipulation",
      "Analyze and visualize datasets with Pandas and Matplotlib",
      "Build and evaluate machine learning models with scikit-learn",
      "Integrate modern LLM APIs into Python workflows",
    ],
    price: 0,
    isFree: true,
    level: "BEGINNER",
    thumbnailUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80",
    promoVideoUrl: "https://www.youtube.com/embed/rfscVS0vtbw",
    isFeatured: true,
    instructor: {
      id: "inst-2",
      name: "Marcus Rivera",
      bio: "Principal Cloud Architect & AI Engineer teaching scalable backend systems, Python, and machine learning.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
    },
    category: { id: "cat-2", name: "Data Science & AI", slug: "data-science-ai" },
    rating: 4.8,
    reviewCount: 628,
    studentCount: 7210,
    totalDuration: 14400,
    lessonCount: 36,
    createdAt: new Date("2026-11-01"),
  },
  {
    id: "demo-3",
    title: "Docker & Kubernetes for Production DevOps",
    slug: "docker-kubernetes-production-devops",
    subtitle: "Containerize microservices, automate CI/CD, and run resilient Kubernetes clusters.",
    description:
      "Learn containerization and orchestration the practical way. Write multi-stage Dockerfiles, configure Kubernetes Deployments, Services, and Ingress, and monitor production workloads.",
    whatYouWillLearn: [
      "Build slim, secure multi-stage Docker images",
      "Deploy and scale applications on Kubernetes",
      "Configure health probes, secrets, and rolling updates",
      "Automate testing and deployments with GitHub Actions",
    ],
    price: 199900,
    isFree: false,
    level: "ADVANCED",
    thumbnailUrl: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=80",
    promoVideoUrl: "https://www.youtube.com/embed/pg19Z8LL06w",
    isFeatured: true,
    instructor: {
      id: "inst-2",
      name: "Marcus Rivera",
      bio: "Principal Cloud Architect & AI Engineer teaching scalable backend systems, Python, and machine learning.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
    },
    category: { id: "cat-3", name: "Cloud & DevOps", slug: "cloud-devops" },
    rating: 4.9,
    reviewCount: 289,
    studentCount: 2150,
    totalDuration: 21600,
    lessonCount: 48,
    createdAt: new Date("2026-09-20"),
  },
  {
    id: "demo-4",
    title: "Modern UI/UX & Design Systems in Figma",
    slug: "modern-ui-ux-design-systems-figma",
    subtitle: "Design accessible, WCAG AA compliant interfaces and scalable component libraries.",
    description:
      "Bridge the gap between design and frontend engineering. Learn typography scales, color tokens, dark mode theming, auto-layout components, and developer handoff.",
    whatYouWillLearn: [
      "Create reusable design tokens for Light and Dark modes",
      "Build accessible interfaces that meet WCAG AA contrast",
      "Construct responsive component libraries using Figma Auto Layout",
    ],
    price: 99900,
    isFree: false,
    level: "BEGINNER",
    thumbnailUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80",
    promoVideoUrl: null,
    isFeatured: true,
    instructor: {
      id: "inst-1",
      name: "Sarah Chen",
      bio: "Staff Frontend Engineer & Educator with 10+ years building React, Next.js, and TypeScript production apps.",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
    },
    category: { id: "cat-4", name: "UI/UX Design", slug: "ui-ux-design" },
    rating: 4.7,
    reviewCount: 194,
    studentCount: 1920,
    totalDuration: 10800,
    lessonCount: 28,
    createdAt: new Date("2026-11-22"),
  },
];

function parseStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.filter((item): item is string => typeof item === "string");
  }
  return [];
}

export async function getCategories(): Promise<CategorySummary[]> {
  try {
    const rows = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { courses: { where: { status: "PUBLISHED" } } },
        },
      },
    });

    if (rows.length === 0) return FALLBACK_CATEGORIES;

    return rows.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      icon: c.icon,
      courseCount: c._count.courses,
    }));
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export interface CourseFilterParams {
  q?: string;
  category?: string;
  level?: string;
  price?: string;
  rating?: string;
  sort?: string;
  featuredOnly?: boolean;
}

export async function getPublishedCourses(
  filters: CourseFilterParams = {}
): Promise<CourseSummary[]> {
  let courses: CourseSummary[] = [];

  try {
    const rows = await prisma.course.findMany({
      where: {
        status: "PUBLISHED",
        ...(filters.featuredOnly ? { isFeatured: true } : {}),
        ...(filters.category ? { category: { slug: filters.category } } : {}),
        ...(filters.level && ["BEGINNER", "INTERMEDIATE", "ADVANCED"].includes(filters.level)
          ? { level: filters.level as CourseLevel }
          : {}),
        ...(filters.price === "free"
          ? { isFree: true }
          : filters.price === "paid"
          ? { isFree: false }
          : {}),
      },
      include: {
        instructor: { select: { id: true, name: true, bio: true, image: true } },
        category: { select: { id: true, name: true, slug: true } },
        reviews: { select: { rating: true } },
        sections: {
          include: {
            lessons: { select: { duration: true } },
          },
        },
        _count: { select: { enrollments: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    courses = rows.map((c) => {
      const reviewCount = c.reviews.length;
      const avgRating =
        reviewCount > 0
          ? Number(
              (c.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
            )
          : 4.8;
      const allLessons = c.sections.flatMap((s) => s.lessons);
      const totalDuration = allLessons.reduce((sum, l) => sum + l.duration, 0);

      return {
        id: c.id,
        title: c.title,
        slug: c.slug,
        subtitle: c.subtitle,
        description: c.description,
        whatYouWillLearn: parseStringArray(c.whatYouWillLearn),
        price: c.price,
        isFree: c.isFree,
        level: c.level,
        thumbnailUrl: c.thumbnailUrl,
        promoVideoUrl: c.promoVideoUrl,
        isFeatured: c.isFeatured,
        instructor: {
          id: c.instructor.id,
          name: c.instructor.name ?? "Instructor",
          bio: c.instructor.bio,
          image: c.instructor.image,
        },
        category: c.category,
        rating: avgRating,
        reviewCount,
        studentCount: c._count.enrollments,
        totalDuration,
        lessonCount: allLessons.length,
        createdAt: c.createdAt,
      };
    });
  } catch {
    courses = [...FALLBACK_COURSES];
  }

  if (courses.length === 0 && !filters.q && !filters.category && !filters.level && !filters.price) {
    courses = [...FALLBACK_COURSES];
  }

  // Apply in-memory search & filter (works identically for DB and fallback)
  if (filters.q) {
    const term = filters.q.toLowerCase();
    courses = courses.filter(
      (c) =>
        c.title.toLowerCase().includes(term) ||
        (c.subtitle?.toLowerCase().includes(term) ?? false) ||
        c.description.toLowerCase().includes(term) ||
        c.category.name.toLowerCase().includes(term)
    );
  }
  if (filters.category) {
    courses = courses.filter((c) => c.category.slug === filters.category);
  }
  if (filters.level && ["BEGINNER", "INTERMEDIATE", "ADVANCED"].includes(filters.level)) {
    courses = courses.filter((c) => c.level === filters.level);
  }
  if (filters.price === "free") {
    courses = courses.filter((c) => c.isFree || c.price === 0);
  } else if (filters.price === "paid") {
    courses = courses.filter((c) => !c.isFree && c.price > 0);
  }
  if (filters.rating) {
    const minRating = Number(filters.rating);
    if (!Number.isNaN(minRating)) {
      courses = courses.filter((c) => c.rating >= minRating);
    }
  }

  // Sorting
  if (filters.sort === "price-asc") {
    courses.sort((a, b) => a.price - b.price);
  } else if (filters.sort === "newest") {
    courses.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } else {
    // popular (default)
    courses.sort((a, b) => b.studentCount - a.studentCount);
  }

  return courses;
}

export async function getCourseBySlug(slug: string) {
  try {
    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        instructor: { select: { id: true, name: true, bio: true, image: true } },
        category: true,
        sections: {
          orderBy: { position: "asc" },
          include: {
            lessons: {
              orderBy: { position: "asc" },
              select: {
                id: true,
                title: true,
                type: true,
                duration: true,
                position: true,
                isFreePreview: true,
              },
            },
          },
        },
        reviews: {
          orderBy: { createdAt: "desc" },
          include: {
            user: { select: { name: true, image: true } },
          },
        },
        _count: { select: { enrollments: true } },
      },
    });

    if (course) {
      return {
        ...course,
        whatYouWillLearn: parseStringArray(course.whatYouWillLearn),
        isFallback: false,
      };
    }
  } catch {
    // Fall through to fallback
  }

  const fallback = FALLBACK_COURSES.find((c) => c.slug === slug);
  if (!fallback) return null;

  return {
    ...fallback,
    sections: [
      {
        id: "sec-1",
        title: "Getting Started & Core Concepts",
        position: 1,
        lessons: [
          { id: "les-1", title: "Course Overview & Roadmap", type: "VIDEO" as const, duration: 480, position: 1, isFreePreview: true },
          { id: "les-2", title: "Architecture & Setup Guide", type: "ARTICLE" as const, duration: 360, position: 2, isFreePreview: true },
        ],
      },
      {
        id: "sec-2",
        title: "Hands-On Project & Assessment",
        position: 2,
        lessons: [
          { id: "les-3", title: "Building the Core Feature", type: "VIDEO" as const, duration: 900, position: 1, isFreePreview: false },
          { id: "les-4", title: "Module Knowledge Check", type: "QUIZ" as const, duration: 300, position: 2, isFreePreview: false },
        ],
      },
    ],
    reviews: [
      {
        id: "rev-1",
        rating: 5,
        comment: "Clear, practical, and straight to the point. Best course I have taken this year.",
        createdAt: new Date("2026-11-10"),
        user: { name: "Alex Morgan", image: null },
      },
    ],
    _count: { enrollments: fallback.studentCount },
    isFallback: true,
  };
}
