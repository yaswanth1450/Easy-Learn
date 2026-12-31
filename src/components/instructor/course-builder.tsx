"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Send, BookOpen, Video, FileText, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";

interface InstructorCourse {
  id: string;
  title: string;
  slug: string;
  price: number;
  isFree: boolean;
  level: string;
  status: string;
  category: { name: string };
  _count: { enrollments: number };
  sections: {
    id: string;
    title: string;
    lessons: { id: string; title: string; type: string; isFreePreview: boolean }[];
  }[];
}

interface CourseBuilderProps {
  categories: { id: string; name: string }[];
  initialCourses: InstructorCourse[];
}

export function InstructorCourseBuilder({
  categories,
  initialCourses,
}: CourseBuilderProps) {
  const router = useRouter();
  const [courses, setCourses] = React.useState(initialCourses);
  const [showForm, setShowForm] = React.useState(false);

  // New Course form state
  const [title, setTitle] = React.useState("");
  const [subtitle, setSubtitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [categoryId, setCategoryId] = React.useState(categories[0]?.id ?? "");
  const [level, setLevel] = React.useState<"BEGINNER" | "INTERMEDIATE" | "ADVANCED">("BEGINNER");
  const [priceDollars, setPriceDollars] = React.useState("0");
  const [thumbnailUrl, setThumbnailUrl] = React.useState("");

  // Curriculum editing inputs per course / section
  const [sectionInputs, setSectionInputs] = React.useState<Record<string, string>>({});
  const [lessonInputs, setLessonInputs] = React.useState<
    Record<string, { title: string; type: "VIDEO" | "ARTICLE" | "QUIZ"; videoUrl: string }>
  >({});

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    const priceCents = Math.max(0, Math.round(Number(priceDollars || 0) * 100));
    const res = await fetch("/api/instructor/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        subtitle,
        description,
        categoryId,
        level,
        price: priceCents,
        thumbnailUrl,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Failed to create course.");
      return;
    }

    toast.success("Draft course created!");
    setCourses((prev) => [{ ...data.course, _count: { enrollments: 0 } }, ...prev]);
    setTitle("");
    setSubtitle("");
    setDescription("");
    setPriceDollars("0");
    setThumbnailUrl("");
    setShowForm(false);
    router.refresh();
  }

  async function handleAddSection(courseId: string) {
    const sectionTitle = sectionInputs[courseId]?.trim();
    if (!sectionTitle) return;
    const res = await fetch("/api/instructor/courses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, action: "ADD_SECTION", sectionTitle }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Could not add section.");
      return;
    }
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId ? { ...c, sections: [...c.sections, data.section] } : c
      )
    );
    setSectionInputs((prev) => ({ ...prev, [courseId]: "" }));
    toast.success("Section added!");
  }

  async function handleAddLesson(courseId: string, sectionId: string) {
    const draft = lessonInputs[sectionId];
    if (!draft?.title?.trim()) return;
    const res = await fetch("/api/instructor/courses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId,
        sectionId,
        action: "ADD_LESSON",
        lessonTitle: draft.title.trim(),
        lessonType: draft.type,
        videoUrl: draft.videoUrl.trim() || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Could not add lesson.");
      return;
    }
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? {
              ...c,
              sections: c.sections.map((s) =>
                s.id === sectionId
                  ? { ...s, lessons: [...s.lessons, data.lesson] }
                  : s
              ),
            }
          : c
      )
    );
    setLessonInputs((prev) => ({
      ...prev,
      [sectionId]: { title: "", type: "VIDEO", videoUrl: "" },
    }));
    toast.success("Lesson added!");
  }

  async function handleChangeStatus(
    courseId: string,
    status: "DRAFT" | "PENDING_REVIEW" | "PUBLISHED" | "ARCHIVED"
  ) {
    const res = await fetch("/api/instructor/courses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, action: "STATUS", status }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Could not update course status.");
      return;
    }
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, status } : c))
    );
    toast.success(`Course status updated to ${status.replace("_", " ")}.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Your Courses & Curriculum Builder</h2>
        <Button onClick={() => setShowForm((s) => !s)} className="gap-1.5">
          <Plus className="h-4 w-4" />
          {showForm ? "Cancel" : "Create New Course"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Course Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateCourse} className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm font-medium">Course Title</label>
                <Input
                  required
                  placeholder="e.g., Building Production APIs with Node.js & MySQL"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm font-medium">Subtitle</label>
                <Input
                  placeholder="Short one-line value proposition..."
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe what students will build and learn..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-input bg-background p-3 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Level</label>
                <select
                  value={level}
                  onChange={(e) =>
                    setLevel(e.target.value as "BEGINNER" | "INTERMEDIATE" | "ADVANCED")
                  }
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Price (INR ₹, 0 for Free)</label>
                <Input
                  type="number"
                  min={0}
                  step="1"
                  value={priceDollars}
                  onChange={(e) => setPriceDollars(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Thumbnail URL (optional)</label>
                <Input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                />
              </div>

              <div className="md:col-span-2">
                <Button type="submit">Save Draft Course</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {courses.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted-foreground">
            You haven&apos;t created any courses yet. Click &ldquo;Create New Course&rdquo; to get started.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {courses.map((course) => (
            <Card key={course.id}>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>{course.title}</CardTitle>
                    <Badge
                      variant={
                        course.status === "PUBLISHED"
                          ? "success"
                          : course.status === "PENDING_REVIEW"
                          ? "warning"
                          : "secondary"
                      }
                    >
                      {course.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {course.category.name} • {course.level} •{" "}
                    {course.isFree ? "Free" : formatPrice(course.price)} •{" "}
                    {course._count.enrollments} students
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/courses/${course.slug}`}>
                    <Button variant="outline" size="sm">
                      Preview
                    </Button>
                  </Link>
                  {course.status === "DRAFT" && (
                    <Button
                      size="sm"
                      onClick={() => handleChangeStatus(course.id, "PENDING_REVIEW")}
                      className="gap-1.5"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Submit for Review
                    </Button>
                  )}
                  {course.status === "PUBLISHED" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleChangeStatus(course.id, "ARCHIVED")}
                    >
                      Archive
                    </Button>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4 border-t border-border pt-4">
                {course.sections.map((section, idx) => {
                  const lessonDraft = lessonInputs[section.id] ?? {
                    title: "",
                    type: "VIDEO" as const,
                    videoUrl: "",
                  };
                  return (
                    <div
                      key={section.id}
                      className="rounded-lg border border-border bg-muted/30 p-4"
                    >
                      <div className="mb-2 flex items-center gap-2 font-semibold text-sm">
                        <BookOpen className="h-4 w-4 text-primary" />
                        Section {idx + 1}: {section.title}
                      </div>

                      <ul className="mb-3 space-y-1.5 pl-6 text-xs">
                        {section.lessons.map((l) => (
                          <li key={l.id} className="flex items-center gap-2">
                            {l.type === "VIDEO" ? (
                              <Video className="h-3.5 w-3.5 text-primary" />
                            ) : l.type === "QUIZ" ? (
                              <HelpCircle className="h-3.5 w-3.5 text-primary" />
                            ) : (
                              <FileText className="h-3.5 w-3.5 text-primary" />
                            )}
                            <span>{l.title}</span>
                            <Badge variant="outline" className="text-[10px]">
                              {l.type}
                            </Badge>
                          </li>
                        ))}
                      </ul>

                      <div className="grid gap-2 sm:grid-cols-4">
                        <Input
                          placeholder="New lesson title..."
                          value={lessonDraft.title}
                          onChange={(e) =>
                            setLessonInputs((prev) => ({
                              ...prev,
                              [section.id]: { ...lessonDraft, title: e.target.value },
                            }))
                          }
                          className="h-8 text-xs sm:col-span-2"
                        />
                        <select
                          value={lessonDraft.type}
                          onChange={(e) =>
                            setLessonInputs((prev) => ({
                              ...prev,
                              [section.id]: {
                                ...lessonDraft,
                                type: e.target.value as "VIDEO" | "ARTICLE" | "QUIZ",
                              },
                            }))
                          }
                          className="h-8 rounded-lg border border-input bg-background px-2 text-xs"
                        >
                          <option value="VIDEO">Video</option>
                          <option value="ARTICLE">Article</option>
                          <option value="QUIZ">Quiz</option>
                        </select>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleAddLesson(course.id, section.id)}
                        >
                          + Add Lesson
                        </Button>
                      </div>
                    </div>
                  );
                })}

                <div className="flex gap-2">
                  <Input
                    placeholder="Add a new section title..."
                    value={sectionInputs[course.id] ?? ""}
                    onChange={(e) =>
                      setSectionInputs((prev) => ({
                        ...prev,
                        [course.id]: e.target.value,
                      }))
                    }
                    className="h-9 text-sm"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleAddSection(course.id)}
                  >
                    + Add Section
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
