import { notFound } from "next/navigation";
import { Award, CheckCircle2, GraduationCap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PrintCertificateButton } from "@/components/certificates/print-button";

export default async function CertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  const cert = await prisma.certificate.findUnique({
    where: { verificationCode: code },
    include: {
      user: { select: { name: true, email: true } },
      course: {
        include: {
          instructor: { select: { name: true } },
        },
      },
    },
  });

  if (!cert) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          Verified Certificate ({cert.verificationCode})
        </div>
        <PrintCertificateButton />
      </div>

      <div className="rounded-2xl border-8 border-double border-primary/30 bg-card p-10 text-center shadow-lg sm:p-16">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <GraduationCap className="h-9 w-9" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          Easy Learn Certificate of Completion
        </p>

        <p className="mt-8 text-sm text-muted-foreground">This certifies that</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {cert.user.name ?? cert.user.email}
        </h1>

        <p className="mt-6 text-sm text-muted-foreground">
          has successfully completed the course
        </p>
        <h2 className="mt-2 text-2xl font-bold text-primary">
          {cert.course.title}
        </h2>

        <div className="mt-12 grid gap-6 border-t border-border pt-8 text-sm sm:grid-cols-3">
          <div>
            <div className="font-semibold">
              {cert.course.instructor.name ?? "Easy Learn Faculty"}
            </div>
            <div className="text-xs text-muted-foreground">Course Instructor</div>
          </div>
          <div className="flex flex-col items-center">
            <Award className="h-7 w-7 text-amber-500" />
            <div className="mt-1 font-mono text-xs">{cert.verificationCode}</div>
          </div>
          <div>
            <div className="font-semibold">
              {cert.issuedAt.toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
            <div className="text-xs text-muted-foreground">Date Issued</div>
          </div>
        </div>
      </div>
    </main>
  );
}
