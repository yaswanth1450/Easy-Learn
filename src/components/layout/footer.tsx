import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2 font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <GraduationCap className="h-4 w-4" />
              </span>
              <span>Easy Learn</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Modern, distraction-free e-learning for developers, designers, and lifelong learners.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/courses" className="hover:text-foreground">Course Catalog</Link></li>
              <li><Link href="/courses?price=free" className="hover:text-foreground">Free Courses</Link></li>
              <li><Link href="/dashboard" className="hover:text-foreground">Student Dashboard</Link></li>
              <li><Link href="/instructor" className="hover:text-foreground">Teach on Easy Learn</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Categories</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/courses?category=web-development" className="hover:text-foreground">Web Development</Link></li>
              <li><Link href="/courses?category=data-science-ai" className="hover:text-foreground">Data Science & AI</Link></li>
              <li><Link href="/courses?category=cloud-devops" className="hover:text-foreground">Cloud & DevOps</Link></li>
              <li><Link href="/courses?category=ui-ux-design" className="hover:text-foreground">UI/UX Design</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Account</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/login" className="hover:text-foreground">Sign In</Link></li>
              <li><Link href="/register" className="hover:text-foreground">Create Account</Link></li>
              <li><Link href="/admin" className="hover:text-foreground">Admin Console</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Easy Learn. All rights reserved.</p>
          <p>Built with Next.js, Prisma, MySQL, Tailwind CSS & Auth.js.</p>
        </div>
      </div>
    </footer>
  );
}
