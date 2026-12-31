"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  HelpCircle,
  MessageSquare,
  PanelRightClose,
  PanelRightOpen,
  PlayCircle,
  StickyNote,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface PlayerProps {
  course: {
    id: string;
    title: string;
    slug: string;
  };
  sections: {
    id: string;
    title: string;
    lessons: {
      id: string;
      title: string;
      type: "VIDEO" | "ARTICLE" | "QUIZ";
      duration: number;
      isFreePreview: boolean;
    }[];
  }[];
  currentLesson: {
    id: string;
    title: string;
    type: "VIDEO" | "ARTICLE" | "QUIZ";
    content: string | null;
    videoUrl: string | null;
    duration: number;
    resources: { id: string; title: string; fileUrl: string; fileType: string | null }[];
    quiz: {
      id: string;
      title: string;
      description: string | null;
      passingScore: number;
      questions: {
        id: string;
        questionText: string;
        options: string[];
      }[];
    } | null;
  };
  completedLessonIds: string[];
  lastWatchedSecond: number;
  initialNotes: { id: string; timestamp: number; content: string }[];
  initialQuestions: {
    id: string;
    title: string;
    body: string;
    user: { name: string | null; role: string };
    answers: {
      id: string;
      body: string;
      user: { name: string | null; role: string };
    }[];
  }[];
  nextLessonId: string | null;
}

export function CoursePlayer({
  course,
  sections,
  currentLesson,
  completedLessonIds: initialCompleted,
  lastWatchedSecond,
  initialNotes,
  initialQuestions,
  nextLessonId,
}: PlayerProps) {
  const router = useRouter();
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [activeTab, setActiveTab] = React.useState<"overview" | "resources" | "qa" | "notes">(
    "overview"
  );
  const [completedIds, setCompletedIds] = React.useState<Set<string>>(
    () => new Set(initialCompleted)
  );
  const [playbackRate, setPlaybackRate] = React.useState(1);

  // Notes state
  const [notes, setNotes] = React.useState(initialNotes);
  const [noteInput, setNoteInput] = React.useState("");

  // Q&A state
  const [questions, setQuestions] = React.useState(initialQuestions);
  const [qTitle, setQTitle] = React.useState("");
  const [qBody, setQBody] = React.useState("");
  const [replyMap, setReplyMap] = React.useState<Record<string, string>>({});

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = React.useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = React.useState<{
    score: number;
    passed: boolean;
    passingScore: number;
    correctCount: number;
    total: number;
    breakdown: {
      questionId: string;
      chosen: number;
      correctIndex: number;
      isCorrect: boolean;
      explanation: string | null;
    }[];
  } | null>(null);

  const isCompleted = completedIds.has(currentLesson.id);
  const totalLessons = sections.reduce((sum, s) => sum + s.lessons.length, 0);
  const progressPercent =
    totalLessons > 0 ? Math.round((completedIds.size / totalLessons) * 100) : 0;

  const isEmbedVideo =
    currentLesson.videoUrl &&
    (currentLesson.videoUrl.includes("youtube.com") ||
      currentLesson.videoUrl.includes("youtu.be") ||
      currentLesson.videoUrl.includes("vimeo.com"));

  React.useEffect(() => {
    if (videoRef.current && lastWatchedSecond > 0) {
      videoRef.current.currentTime = lastWatchedSecond;
    }
  }, [lastWatchedSecond, currentLesson.id]);

  function handlePlaybackRateChange(rate: number) {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  }

  async function toggleComplete() {
    const nextState = !isCompleted;
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId: currentLesson.id,
        isCompleted: nextState,
        lastWatchedSecond: Math.floor(videoRef.current?.currentTime ?? 0),
      }),
    });

    if (!res.ok) {
      toast.error("Could not update lesson progress.");
      return;
    }

    const data = await res.json();
    setCompletedIds((prev) => {
      const copy = new Set(prev);
      if (nextState) copy.add(currentLesson.id);
      else copy.delete(currentLesson.id);
      return copy;
    });

    if (data.certificateCode) {
      toast.success("Course 100% complete! Your certificate is ready.", {
        action: {
          label: "View Certificate",
          onClick: () => router.push(`/certificates/${data.certificateCode}`),
        },
      });
    } else {
      toast.success(nextState ? "Lesson marked complete!" : "Marked as incomplete");
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const timestamp = Math.floor(videoRef.current?.currentTime ?? 0);
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId: currentLesson.id,
        timestamp,
        content: noteInput.trim(),
      }),
    });
    if (!res.ok) {
      toast.error("Failed to save note.");
      return;
    }
    const { note } = await res.json();
    setNotes((prev) => [note, ...prev]);
    setNoteInput("");
    toast.success("Note saved!");
  }

  async function handleDeleteNote(id: string) {
    await fetch(`/api/notes?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    setNotes((prev) => prev.filter((n) => n.id !== id));
    toast.success("Note removed");
  }

  async function handleAskQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!qTitle.trim() || !qBody.trim()) return;
    const res = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId: currentLesson.id,
        title: qTitle.trim(),
        body: qBody.trim(),
      }),
    });
    if (!res.ok) {
      toast.error("Failed to post question.");
      return;
    }
    const { question } = await res.json();
    setQuestions((prev) => [question, ...prev]);
    setQTitle("");
    setQBody("");
    toast.success("Question posted!");
  }

  async function handleReply(questionId: string) {
    const body = replyMap[questionId]?.trim();
    if (!body) return;
    const res = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, body }),
    });
    if (!res.ok) {
      toast.error("Failed to post reply.");
      return;
    }
    const { answer } = await res.json();
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId ? { ...q, answers: [...q.answers, answer] } : q
      )
    );
    setReplyMap((prev) => ({ ...prev, [questionId]: "" }));
    toast.success("Reply added!");
  }

  async function handleSubmitQuiz() {
    if (!currentLesson.quiz) return;
    const ordered = currentLesson.quiz.questions.map(
      (_, idx) => selectedAnswers[idx] ?? 0
    );
    const res = await fetch("/api/quizzes/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quizId: currentLesson.quiz.id,
        selectedOptions: ordered,
      }),
    });
    if (!res.ok) {
      toast.error("Could not grade quiz.");
      return;
    }
    const result = await res.json();
    setQuizResult(result);
    if (result.passed) {
      setCompletedIds((prev) => new Set(prev).add(currentLesson.id));
      toast.success(`Quiz passed with ${result.score}%!`);
    } else {
      toast.error(`Scored ${result.score}%. Passing score is ${result.passingScore}%. Try again!`);
    }
  }

  function formatTimestamp(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      {/* Top Player Bar */}
      <div className="border-b border-border bg-card px-4 py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-1">
                <ChevronLeft className="h-4 w-4" />
                Dashboard
              </Button>
            </Link>
            <div className="h-5 w-px bg-border" />
            <span className="line-clamp-1 font-semibold">{course.title}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 text-xs sm:flex">
              <span className="text-muted-foreground">Progress:</span>
              <span className="font-semibold text-primary">{progressPercent}%</span>
              <div className="h-2 w-24 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSidebarOpen((o) => !o)}
              className="gap-1.5"
            >
              {sidebarOpen ? (
                <PanelRightClose className="h-4 w-4" />
              ) : (
                <PanelRightOpen className="h-4 w-4" />
              )}
              Curriculum
            </Button>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Left: Lesson Stage + Tabs */}
        <div className="min-w-0 flex-1 p-4 sm:p-6">
          {/* Lesson Content Area */}
          {currentLesson.type === "VIDEO" && (
            <div className="space-y-2">
              <div className="overflow-hidden rounded-xl border border-border bg-black shadow-sm">
                {currentLesson.videoUrl ? (
                  isEmbedVideo ? (
                    <iframe
                      src={currentLesson.videoUrl}
                      title={currentLesson.title}
                      className="aspect-video w-full"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      ref={videoRef}
                      src={currentLesson.videoUrl}
                      controls
                      className="aspect-video w-full"
                    />
                  )
                ) : (
                  <div className="flex aspect-video items-center justify-center text-sm text-slate-400">
                    No video URL attached to this lesson yet.
                  </div>
                )}
              </div>
              {!isEmbedVideo && currentLesson.videoUrl && (
                <div className="flex items-center justify-end gap-1.5 text-xs">
                  <span className="text-muted-foreground">Speed:</span>
                  {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => handlePlaybackRateChange(rate)}
                      className={`rounded px-2 py-0.5 ${
                        playbackRate === rate
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground"
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentLesson.type === "ARTICLE" && (
            <Card>
              <CardContent className="prose dark:prose-invert max-w-none p-6 sm:p-8">
                <h2 className="mb-4 text-2xl font-bold">{currentLesson.title}</h2>
                <div className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                  {currentLesson.content ?? "Article content coming soon."}
                </div>
              </CardContent>
            </Card>
          )}

          {currentLesson.type === "QUIZ" && currentLesson.quiz && (
            <Card>
              <CardContent className="space-y-6 p-6">
                <div>
                  <Badge variant="secondary" className="mb-2">
                    Passing Score: {currentLesson.quiz.passingScore}%
                  </Badge>
                  <h2 className="text-2xl font-bold">{currentLesson.quiz.title}</h2>
                  {currentLesson.quiz.description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {currentLesson.quiz.description}
                    </p>
                  )}
                </div>

                <div className="space-y-5">
                  {currentLesson.quiz.questions.map((q, qIdx) => {
                    const resultItem = quizResult?.breakdown.find(
                      (b) => b.questionId === q.id
                    );
                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-border bg-muted/30 p-4"
                      >
                        <p className="mb-3 font-medium">
                          {qIdx + 1}. {q.questionText}
                        </p>
                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = selectedAnswers[qIdx] === optIdx;
                            return (
                              <label
                                key={optIdx}
                                className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors ${
                                  selected
                                    ? "border-primary bg-accent"
                                    : "border-border bg-card hover:bg-muted/60"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`q-${q.id}`}
                                  checked={selected}
                                  onChange={() =>
                                    setSelectedAnswers((prev) => ({
                                      ...prev,
                                      [qIdx]: optIdx,
                                    }))
                                  }
                                  className="accent-primary"
                                />
                                <span>{opt}</span>
                              </label>
                            );
                          })}
                        </div>
                        {resultItem && (
                          <div
                            className={`mt-3 rounded-lg p-2.5 text-xs ${
                              resultItem.isCorrect
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                : "bg-destructive/10 text-destructive"
                            }`}
                          >
                            <strong>
                              {resultItem.isCorrect ? "Correct!" : "Incorrect."}
                            </strong>{" "}
                            {resultItem.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {quizResult && (
                  <div className="flex items-center justify-between rounded-xl border border-border bg-accent/50 p-4">
                    <div>
                      <div className="text-lg font-bold">
                        Score: {quizResult.score}% ({quizResult.correctCount}/
                        {quizResult.total})
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {quizResult.passed
                          ? "Great job! You passed this assessment."
                          : `You need at least ${quizResult.passingScore}% to pass.`}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setQuizResult(null);
                        setSelectedAnswers({});
                      }}
                    >
                      Retry Quiz
                    </Button>
                  </div>
                )}

                <Button onClick={handleSubmitQuiz}>Submit Quiz</Button>
              </CardContent>
            </Card>
          )}

          {/* Action Row: Title + Mark Complete + Next Lesson */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
            <h1 className="text-xl font-bold">{currentLesson.title}</h1>
            <div className="flex items-center gap-2">
              <Button
                variant={isCompleted ? "secondary" : "default"}
                size="sm"
                onClick={toggleComplete}
                className="gap-1.5"
              >
                <CheckCircle2 className="h-4 w-4" />
                {isCompleted ? "Completed" : "Mark as Complete"}
              </Button>
              {nextLessonId && (
                <Link href={`/learn/${course.slug}/${nextLessonId}`}>
                  <Button variant="outline" size="sm" className="gap-1">
                    Next Lesson
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Lesson Tabs */}
          <div className="mt-5">
            <div className="flex flex-wrap gap-2 border-b border-border pb-3">
              {[
                { id: "overview", label: "Overview", icon: FileText },
                {
                  id: "resources",
                  label: `Resources (${currentLesson.resources.length})`,
                  icon: Download,
                },
                {
                  id: "qa",
                  label: `Q&A (${questions.length})`,
                  icon: MessageSquare,
                },
                {
                  id: "notes",
                  label: `Notes (${notes.length})`,
                  icon: StickyNote,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setActiveTab(tab.id as "overview" | "resources" | "qa" | "notes")
                  }
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="py-5">
              {activeTab === "overview" && (
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {currentLesson.content ?? "Follow along with this lesson and mark it complete once finished."}
                </p>
              )}

              {activeTab === "resources" && (
                <div className="space-y-2.5">
                  {currentLesson.resources.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No downloadable resources attached to this lesson.
                    </p>
                  ) : (
                    currentLesson.resources.map((res) => (
                      <a
                        key={res.id}
                        href={res.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-lg border border-border bg-card p-3.5 text-sm hover:border-primary/40"
                      >
                        <span className="font-medium">{res.title}</span>
                        <span className="flex items-center gap-1 text-xs text-primary">
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </span>
                      </a>
                    ))
                  )}
                </div>
              )}

              {activeTab === "qa" && (
                <div className="space-y-6">
                  <form onSubmit={handleAskQuestion} className="space-y-3 rounded-xl border border-border bg-card p-4">
                    <h3 className="text-sm font-semibold">Ask a Question</h3>
                    <Input
                      placeholder="Question title..."
                      value={qTitle}
                      onChange={(e) => setQTitle(e.target.value)}
                      required
                    />
                    <textarea
                      rows={3}
                      placeholder="Describe what you're stuck on..."
                      value={qBody}
                      onChange={(e) => setQBody(e.target.value)}
                      required
                      className="w-full rounded-lg border border-input bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <Button type="submit" size="sm">
                      Post Question
                    </Button>
                  </form>

                  <div className="space-y-4">
                    {questions.map((q) => (
                      <Card key={q.id}>
                        <CardContent className="space-y-3 p-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm">{q.title}</span>
                              <Badge variant="outline" className="text-[10px]">
                                {q.user.name ?? "Student"}
                              </Badge>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">{q.body}</p>
                          </div>

                          {q.answers.length > 0 && (
                            <div className="space-y-2 border-l-2 border-primary/30 pl-3">
                              {q.answers.map((a) => (
                                <div key={a.id} className="text-xs">
                                  <span className="font-semibold">
                                    {a.user.name ?? "User"}
                                  </span>{" "}
                                  {a.user.role === "INSTRUCTOR" && (
                                    <Badge variant="default" className="ml-1 text-[10px]">
                                      Instructor
                                    </Badge>
                                  )}
                                  <p className="mt-0.5 text-muted-foreground">{a.body}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="flex gap-2">
                            <Input
                              placeholder="Write a reply..."
                              value={replyMap[q.id] ?? ""}
                              onChange={(e) =>
                                setReplyMap((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.value,
                                }))
                              }
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleReply(q.id)}
                            >
                              Reply
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "notes" && (
                <div className="space-y-4">
                  <form onSubmit={handleAddNote} className="flex gap-2">
                    <Input
                      placeholder="Add a timestamped personal note for this lesson..."
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                    />
                    <Button type="submit" size="sm">
                      Save Note
                    </Button>
                  </form>

                  {notes.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No notes saved for this lesson yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {notes.map((n) => (
                        <div
                          key={n.id}
                          className="flex items-start justify-between gap-3 rounded-lg border border-border bg-card p-3.5"
                        >
                          <div>
                            <Badge variant="secondary" className="mb-1 font-mono text-[11px]">
                              {formatTimestamp(n.timestamp)}
                            </Badge>
                            <p className="text-sm">{n.content}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteNote(n.id)}
                            aria-label="Delete note"
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Collapsible Curriculum Sidebar */}
        {sidebarOpen && (
          <aside className="w-full shrink-0 border-t border-border bg-card lg:w-80 lg:border-l lg:border-t-0">
            <div className="border-b border-border p-4">
              <h2 className="font-semibold">Course Content</h2>
              <p className="text-xs text-muted-foreground">
                {completedIds.size} of {totalLessons} lessons completed
              </p>
            </div>
            <div className="divide-y divide-border">
              {sections.map((section, idx) => (
                <div key={section.id} className="p-3">
                  <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Section {idx + 1}: {section.title}
                  </div>
                  <ul className="space-y-1">
                    {section.lessons.map((l) => {
                      const active = l.id === currentLesson.id;
                      const done = completedIds.has(l.id);
                      const Icon =
                        l.type === "VIDEO"
                          ? PlayCircle
                          : l.type === "QUIZ"
                          ? HelpCircle
                          : FileText;
                      return (
                        <li key={l.id}>
                          <Link
                            href={`/learn/${course.slug}/${l.id}`}
                            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                              active
                                ? "bg-primary/10 font-semibold text-primary"
                                : "hover:bg-muted"
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            ) : (
                              <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                            )}
                            <span className="line-clamp-1 flex-1">{l.title}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
            {progressPercent === 100 && (
              <div className="border-t border-border p-4">
                <Link href="/dashboard">
                  <Button variant="outline" size="sm" className="w-full gap-1.5">
                    <Award className="h-4 w-4 text-primary" />
                    View Certificate in Dashboard
                  </Button>
                </Link>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
