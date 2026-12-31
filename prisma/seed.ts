import { PrismaClient, Role, CourseLevel, CourseStatus, LessonType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Easy Learn database...");

  const passwordHash = await bcrypt.hash("Password123!", 10);

  // 1. Seed Users (1 Admin, 2 Instructors, 1 Student)
  const admin = await prisma.user.upsert({
    where: { email: "admin@easylearn.dev" },
    update: {},
    create: {
      name: "Jordan Taylor",
      email: "admin@easylearn.dev",
      passwordHash,
      role: Role.ADMIN,
      bio: "Platform administrator and curriculum quality lead at Easy Learn.",
      image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80",
    },
  });

  const instructor1 = await prisma.user.upsert({
    where: { email: "sarah@easylearn.dev" },
    update: {},
    create: {
      name: "Sarah Chen",
      email: "sarah@easylearn.dev",
      passwordHash,
      role: Role.INSTRUCTOR,
      bio: "Staff Frontend Engineer & Educator with 10+ years building React, Next.js, and TypeScript production apps.",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
    },
  });

  const instructor2 = await prisma.user.upsert({
    where: { email: "marcus@easylearn.dev" },
    update: {},
    create: {
      name: "Marcus Rivera",
      email: "marcus@easylearn.dev",
      passwordHash,
      role: Role.INSTRUCTOR,
      bio: "Principal Cloud Architect & AI Engineer teaching scalable backend systems, Python, and machine learning.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
    },
  });

  const student = await prisma.user.upsert({
    where: { email: "alex@easylearn.dev" },
    update: {},
    create: {
      name: "Alex Morgan",
      email: "alex@easylearn.dev",
      passwordHash,
      role: Role.STUDENT,
      bio: "Full-stack developer leveling up in TypeScript, distributed systems, and AI.",
      image: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200&q=80",
    },
  });

  // 2. Seed Categories
  const categoryData = [
    {
      name: "Web Development",
      slug: "web-development",
      description: "Modern frontend, backend, and full-stack web engineering.",
      icon: "Code2",
    },
    {
      name: "Data Science & AI",
      slug: "data-science-ai",
      description: "Python, machine learning, LLMs, and applied analytics.",
      icon: "Brain",
    },
    {
      name: "Cloud & DevOps",
      slug: "cloud-devops",
      description: "Docker, Kubernetes, AWS, CI/CD, and scalable infrastructure.",
      icon: "Cloud",
    },
    {
      name: "UI/UX Design",
      slug: "ui-ux-design",
      description: "Design systems, Figma workflows, accessibility, and prototyping.",
      icon: "Palette",
    },
    {
      name: "Mobile Development",
      slug: "mobile-development",
      description: "Cross-platform mobile apps with React Native and Flutter.",
      icon: "Smartphone",
    },
    {
      name: "Cybersecurity",
      slug: "cybersecurity",
      description: "Application security, ethical hacking, and cloud defense.",
      icon: "Shield",
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryData) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, icon: cat.icon },
      create: cat,
    });
    categories[cat.slug] = created.id;
  }

  // 3. Seed Courses with Sections, Lessons, Resources, and Quizzes
  const course1 = await prisma.course.upsert({
    where: { slug: "fullstack-nextjs-typescript-mastery" },
    update: {},
    create: {
      title: "Full-Stack Next.js 15 & TypeScript Mastery",
      slug: "fullstack-nextjs-typescript-mastery",
      subtitle: "Build production-ready web apps with App Router, Prisma, Tailwind CSS, and Auth.js.",
      description:
        "Go from fundamentals to deploying scalable full-stack applications with Next.js App Router. You will master Server Components, Server Actions, PostgreSQL with Prisma ORM, authentication, payments, and performance optimization.",
      whatYouWillLearn: [
        "Architect scalable Next.js App Router applications with TypeScript",
        "Design normalized PostgreSQL schemas with Prisma ORM",
        "Implement secure role-based authentication and server-side validation",
        "Deploy and optimize full-stack apps with caching and streaming",
      ],
      price: 149900,
      isFree: false,
      level: CourseLevel.INTERMEDIATE,
      thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
      promoVideoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      status: CourseStatus.PUBLISHED,
      isFeatured: true,
      instructorId: instructor1.id,
      categoryId: categories["web-development"],
      sections: {
        create: [
          {
            title: "Getting Started with App Router",
            position: 1,
            lessons: {
              create: [
                {
                  title: "Course Overview & Architecture Walkthrough",
                  type: LessonType.VIDEO,
                  videoUrl: "https://www.youtube.com/embed/Sklc_fQBmcs",
                  duration: 480,
                  position: 1,
                  isFreePreview: true,
                  content: "Welcome to Full-Stack Next.js 15 Mastery! In this lesson we review the complete architecture we will build.",
                  resources: {
                    create: [
                      {
                        title: "Architecture Diagram & Starter Checklist (PDF)",
                        fileUrl: "https://example.com/resources/nextjs-architecture.pdf",
                        fileType: "pdf",
                      },
                    ],
                  },
                },
                {
                  title: "Server vs Client Components Deep Dive",
                  type: LessonType.ARTICLE,
                  duration: 360,
                  position: 2,
                  isFreePreview: true,
                  content:
                    "## Understanding React Server Components\n\nServer Components run exclusively on the server, keeping bundle sizes small and enabling direct database access without exposing secrets to the browser.\n\n### When to use Client Components\n- Interactive event handlers (`onClick`, `onChange`)\n- React state and lifecycle hooks (`useState`, `useEffect`)\n- Browser-only APIs (`localStorage`, `window`)",
                },
              ],
            },
          },
          {
            title: "Database Modeling & Server Actions",
            position: 2,
            lessons: {
              create: [
                {
                  title: "Designing Normalized Schemas with Prisma",
                  type: LessonType.VIDEO,
                  videoUrl: "https://www.youtube.com/embed/RebA5J-rlwg",
                  duration: 720,
                  position: 1,
                  isFreePreview: false,
                  content: "Learn how to structure relations, indexes, and cascade rules in PostgreSQL using Prisma.",
                },
                {
                  title: "App Router & Prisma Knowledge Check",
                  type: LessonType.QUIZ,
                  duration: 300,
                  position: 2,
                  isFreePreview: false,
                  quiz: {
                    create: {
                      title: "Next.js & Prisma Fundamentals Quiz",
                      description: "Verify your understanding of Server Components and Prisma relations.",
                      passingScore: 70,
                      questions: {
                        create: [
                          {
                            questionText: "Where do React Server Components execute?",
                            options: [
                              "Only in the browser",
                              "Exclusively on the server",
                              "Inside a Web Worker",
                              "Only during static export",
                            ],
                            correctIndex: 1,
                            explanation: "Server Components render exclusively on the server and never ship their component code to the client bundle.",
                            position: 1,
                          },
                          {
                            questionText: "Which Prisma directive enforces unique pairs of columns (e.g., userId and courseId)?",
                            options: ["@id", "@@index", "@@unique", "@default"],
                            correctIndex: 2,
                            explanation: "@@unique([userId, courseId]) creates a composite unique constraint in PostgreSQL.",
                            position: 2,
                          },
                        ],
                      },
                    },
                  },
                },
              ],
            },
          },
        ],
      },
    },
    include: {
      sections: { include: { lessons: true } },
    },
  });

  const course2 = await prisma.course.upsert({
    where: { slug: "python-for-data-science-and-ai" },
    update: {},
    create: {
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
      level: CourseLevel.BEGINNER,
      thumbnailUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80",
      status: CourseStatus.PUBLISHED,
      isFeatured: true,
      instructorId: instructor2.id,
      categoryId: categories["data-science-ai"],
      sections: {
        create: [
          {
            title: "Python Foundations for Data",
            position: 1,
            lessons: {
              create: [
                {
                  title: "Setting Up Your Python & Jupyter Environment",
                  type: LessonType.VIDEO,
                  videoUrl: "https://www.youtube.com/embed/rfscVS0vtbw",
                  duration: 540,
                  position: 1,
                  isFreePreview: true,
                  content: "Install Python, create virtual environments, and launch your first notebook.",
                },
                {
                  title: "Working with DataFrames in Pandas",
                  type: LessonType.ARTICLE,
                  duration: 420,
                  position: 2,
                  isFreePreview: true,
                  content:
                    "## Pandas Essentials\n\nPandas DataFrames are the backbone of tabular data analysis in Python. Use `.head()`, `.describe()`, and `.groupby()` to inspect and aggregate data efficiently.",
                },
              ],
            },
          },
          {
            title: "Intro to Machine Learning",
            position: 2,
            lessons: {
              create: [
                {
                  title: "Train/Test Splits & Model Evaluation",
                  type: LessonType.QUIZ,
                  duration: 300,
                  position: 1,
                  isFreePreview: false,
                  quiz: {
                    create: {
                      title: "ML Fundamentals Check",
                      passingScore: 70,
                      questions: {
                        create: [
                          {
                            questionText: "Why do we split data into training and test sets?",
                            options: [
                              "To make training slower",
                              "To evaluate how well a model generalizes to unseen data",
                              "To delete duplicate columns",
                              "To reduce file size on disk",
                            ],
                            correctIndex: 1,
                            explanation: "Holding out a test set measures generalization and detects overfitting.",
                            position: 1,
                          },
                        ],
                      },
                    },
                  },
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.course.upsert({
    where: { slug: "docker-kubernetes-production-devops" },
    update: {},
    create: {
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
      level: CourseLevel.ADVANCED,
      thumbnailUrl: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=80",
      status: CourseStatus.PUBLISHED,
      isFeatured: true,
      instructorId: instructor2.id,
      categoryId: categories["cloud-devops"],
      sections: {
        create: [
          {
            title: "Containerization Essentials",
            position: 1,
            lessons: {
              create: [
                {
                  title: "Multi-Stage Dockerfiles Explained",
                  type: LessonType.VIDEO,
                  videoUrl: "https://www.youtube.com/embed/pg19Z8LL06w",
                  duration: 600,
                  position: 1,
                  isFreePreview: true,
                  content: "Reduce image sizes by 80% using multi-stage Docker builds.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.course.upsert({
    where: { slug: "modern-ui-ux-design-systems-figma" },
    update: {},
    create: {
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
      level: CourseLevel.BEGINNER,
      thumbnailUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80",
      status: CourseStatus.PUBLISHED,
      isFeatured: true,
      instructorId: instructor1.id,
      categoryId: categories["ui-ux-design"],
      sections: {
        create: [
          {
            title: "Design Tokens & Accessibility",
            position: 1,
            lessons: {
              create: [
                {
                  title: "Color Contrast & Typography Hierarchy",
                  type: LessonType.ARTICLE,
                  duration: 300,
                  position: 1,
                  isFreePreview: true,
                  content:
                    "## Accessible Design Systems\n\nEnsure body text maintains at least a 4.5:1 contrast ratio against its background in both light and dark modes.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.course.upsert({
    where: { slug: "web-application-security-fundamentals" },
    update: {},
    create: {
      title: "Web Application Security Fundamentals",
      slug: "web-application-security-fundamentals",
      subtitle: "Defend modern web apps against OWASP Top 10 vulnerabilities and auth pitfalls.",
      description:
        "Protect your users and infrastructure by understanding how common web vulnerabilities work and how to prevent them with secure coding patterns, validation, and defense-in-depth.",
      whatYouWillLearn: [
        "Prevent XSS, CSRF, and SQL injection in modern frameworks",
        "Implement robust authentication, RBAC, and session security",
        "Audit APIs and dependencies for security regressions",
      ],
      price: 129900,
      isFree: false,
      level: CourseLevel.INTERMEDIATE,
      thumbnailUrl: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&q=80",
      status: CourseStatus.PENDING_REVIEW,
      isFeatured: false,
      instructorId: instructor2.id,
      categoryId: categories["cybersecurity"],
      sections: {
        create: [
          {
            title: "OWASP Top 10 Overview",
            position: 1,
            lessons: {
              create: [
                {
                  title: "Input Validation & Sanitization",
                  type: LessonType.ARTICLE,
                  duration: 420,
                  position: 1,
                  isFreePreview: true,
                  content: "Always validate request payloads server-side using strict schemas like Zod.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  // 4. Seed Sample Enrollment, Progress, Review, Note, and Coupon
  await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: student.id,
        courseId: course1.id,
      },
    },
    update: {},
    create: {
      userId: student.id,
      courseId: course1.id,
      pricePaid: 149900,
    },
  });

  await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: student.id,
        courseId: course2.id,
      },
    },
    update: {},
    create: {
      userId: student.id,
      courseId: course2.id,
      pricePaid: 0,
    },
  });

  const firstLesson = course1.sections[0]?.lessons[0];
  if (firstLesson) {
    await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: student.id,
          lessonId: firstLesson.id,
        },
      },
      update: {},
      create: {
        userId: student.id,
        lessonId: firstLesson.id,
        isCompleted: true,
        lastWatchedSecond: 480,
      },
    });

    await prisma.note.create({
      data: {
        userId: student.id,
        lessonId: firstLesson.id,
        timestamp: 125,
        content: "Great breakdown of Server Components vs Client Components boundaries.",
      },
    });
  }

  await prisma.review.upsert({
    where: {
      userId_courseId: {
        userId: student.id,
        courseId: course1.id,
      },
    },
    update: {},
    create: {
      userId: student.id,
      courseId: course1.id,
      rating: 5,
      comment: "Super clear explanations and production-grade Prisma patterns. Highly recommended!",
    },
  });

  await prisma.coupon.upsert({
    where: { code: "WELCOME20" },
    update: {},
    create: {
      code: "WELCOME20",
      discountPercent: 20,
      maxUses: 500,
      isActive: true,
    },
  });

  console.log("Seed completed successfully!");
  console.log("Demo accounts (password: Password123!):");
  console.log(`  Admin:      ${admin.email}`);
  console.log(`  Instructor: ${instructor1.email}`);
  console.log(`  Instructor: ${instructor2.email}`);
  console.log(`  Student:    ${student.email}`);
}

main()
  .catch((error) => {
    console.error("Error seeding database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
