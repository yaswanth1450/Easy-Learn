"use client";

import * as React from "react";
import { toast } from "sonner";
import { Check, Star, X, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AdminProps {
  initialUsers: {
    id: string;
    name: string | null;
    email: string;
    role: "STUDENT" | "INSTRUCTOR" | "ADMIN";
    isActive: boolean;
    createdAt: string;
  }[];
  initialCourses: {
    id: string;
    title: string;
    slug: string;
    status: "DRAFT" | "PENDING_REVIEW" | "PUBLISHED" | "ARCHIVED";
    isFeatured: boolean;
    instructorName: string;
    categoryName: string;
    enrollmentsCount: number;
  }[];
  initialCategories: {
    id: string;
    name: string;
    slug: string;
    courseCount: number;
  }[];
}

export function AdminConsole({
  initialUsers,
  initialCourses,
  initialCategories,
}: AdminProps) {
  const [tab, setTab] = React.useState<"courses" | "users" | "categories">("courses");
  const [users, setUsers] = React.useState(initialUsers);
  const [courses, setCourses] = React.useState(initialCourses);
  const [categories, setCategories] = React.useState(initialCategories);

  const [newCatName, setNewCatName] = React.useState("");
  const [newCatDesc, setNewCatDesc] = React.useState("");

  async function updateCourse(
    courseId: string,
    payload: { status?: AdminProps["initialCourses"][number]["status"]; isFeatured?: boolean }
  ) {
    const res = await fetch("/api/admin/courses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, ...payload }),
    });
    if (!res.ok) {
      toast.error("Failed to update course.");
      return;
    }
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, ...payload } : c))
    );
    toast.success("Course updated.");
  }

  async function updateUser(
    userId: string,
    payload: { role?: "STUDENT" | "INSTRUCTOR" | "ADMIN"; isActive?: boolean }
  ) {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...payload }),
    });
    if (!res.ok) {
      toast.error("Failed to update user.");
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...payload } : u))
    );
    toast.success("User updated.");
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName.trim(), description: newCatDesc.trim() }),
    });
    if (!res.ok) {
      toast.error("Could not create category (name may already exist).");
      return;
    }
    const { category } = await res.json();
    setCategories((prev) => [...prev, { ...category, courseCount: 0 }]);
    setNewCatName("");
    setNewCatDesc("");
    toast.success("Category created!");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          { id: "courses", label: `Courses & Approvals (${courses.length})` },
          { id: "users", label: `Users (${users.length})` },
          { id: "categories", label: `Categories (${categories.length})` },
        ].map((t) => (
          <Button
            key={t.id}
            variant={tab === t.id ? "default" : "ghost"}
            size="sm"
            onClick={() => setTab(t.id as "courses" | "users" | "categories")}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {tab === "courses" && (
        <div className="space-y-3">
          {courses.map((course) => (
            <Card key={course.id}>
              <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{course.title}</span>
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
                    {course.isFeatured && <Badge variant="default">Featured</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    By {course.instructorName} • {course.categoryName} •{" "}
                    {course.enrollmentsCount} enrollments
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {course.status !== "PUBLISHED" && (
                    <Button
                      size="sm"
                      onClick={() => updateCourse(course.id, { status: "PUBLISHED" })}
                      className="gap-1"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                  )}
                  {course.status === "PENDING_REVIEW" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateCourse(course.id, { status: "DRAFT" })}
                      className="gap-1"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateCourse(course.id, { isFeatured: !course.isFeatured })
                    }
                    className="gap-1"
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        course.isFeatured ? "fill-amber-400 text-amber-400" : ""
                      }`}
                    />
                    {course.isFeatured ? "Unfeature" : "Feature"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{u.name ?? "Unnamed"}</div>
                    <div className="text-xs text-muted-foreground">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        updateUser(u.id, {
                          role: e.target.value as "STUDENT" | "INSTRUCTOR" | "ADMIN",
                        })
                      }
                      className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                    >
                      <option value="STUDENT">STUDENT</option>
                      <option value="INSTRUCTOR">INSTRUCTOR</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.isActive ? "success" : "destructive"}>
                      {u.isActive ? "Active" : "Suspended"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant={u.isActive ? "outline" : "default"}
                      onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                    >
                      {u.isActive ? "Suspend" : "Activate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "categories" && (
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Add Category</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateCategory} className="space-y-3">
                <Input
                  placeholder="Category name (e.g. System Design)"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  required
                />
                <Input
                  placeholder="Short description..."
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                />
                <Button type="submit" size="sm" className="w-full gap-1">
                  <Plus className="h-4 w-4" />
                  Create Category
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-2 md:col-span-2">
            {categories.map((cat) => (
              <Card key={cat.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <div className="font-semibold text-sm">{cat.name}</div>
                    <div className="text-xs text-muted-foreground">/{cat.slug}</div>
                  </div>
                  <Badge variant="secondary">{cat.courseCount} courses</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
