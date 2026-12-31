"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Award,
  CheckCircle2,
  Clock,
  Heart,
  Loader2,
  PlayCircle,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { formatDuration, formatPrice } from "@/lib/utils";

interface EnrollCardProps {
  courseId: string;
  courseSlug: string;
  firstLessonId?: string;
  price: number;
  isFree: boolean;
  isEnrolled: boolean;
  isWishlisted: boolean;
  lessonCount: number;
  totalDuration: number;
  isFallback?: boolean;
}

export function EnrollCard({
  courseId,
  courseSlug,
  firstLessonId,
  price,
  isFree,
  isEnrolled,
  isWishlisted: initialWishlisted,
  lessonCount,
  totalDuration,
  isFallback,
}: EnrollCardProps) {
  const router = useRouter();
  const [couponCode, setCouponCode] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [wishlisted, setWishlisted] = React.useState(initialWishlisted);

  async function handleEnroll() {
    if (isFallback) {
      toast.info("Connect MySQL and run npm run db:push && npm run db:seed to enable live enrollments.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          couponCode: couponCode.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (res.status === 401) {
        toast.info("Please sign in to enroll in this course.");
        router.push(`/login?callbackUrl=/courses/${courseSlug}`);
        return;
      }

      if (!res.ok) {
        toast.error(data.error ?? "Enrollment failed.");
        return;
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      toast.success("Enrolled successfully! Welcome to the course.");
      router.push(
        firstLessonId
          ? `/learn/${courseSlug}/${firstLessonId}`
          : "/dashboard"
      );
      router.refresh();
    } catch {
      toast.error("Something went wrong during enrollment.");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleWishlist() {
    if (isFallback) {
      setWishlisted((w) => !w);
      toast.success(wishlisted ? "Removed from wishlist" : "Saved to wishlist");
      return;
    }
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      if (res.status === 401) {
        router.push(`/login?callbackUrl=/courses/${courseSlug}`);
        return;
      }
      const data = await res.json();
      setWishlisted(Boolean(data.wishlisted));
      toast.success(data.wishlisted ? "Saved to wishlist" : "Removed from wishlist");
    } catch {
      toast.error("Unable to update wishlist.");
    }
  }

  return (
    <Card className="sticky top-24">
      <CardContent className="space-y-5 p-6">
        <div className="flex items-baseline justify-between">
          <span className="text-3xl font-extrabold">
            {isFree ? "Free" : formatPrice(price)}
          </span>
          {!isFree && (
            <span className="text-xs text-muted-foreground">One-time purchase</span>
          )}
        </div>

        {isEnrolled ? (
          <Link
            href={
              firstLessonId
                ? `/learn/${courseSlug}/${firstLessonId}`
                : "/dashboard"
            }
            className="block"
          >
            <Button size="lg" className="w-full gap-2">
              <PlayCircle className="h-5 w-5" />
              Continue Learning
            </Button>
          </Link>
        ) : (
          <div className="space-y-3">
            {!isFree && (
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Coupon (e.g. WELCOME20)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="pl-8 text-xs"
                  />
                </div>
              </div>
            )}

            <Button
              size="lg"
              className="w-full"
              onClick={handleEnroll}
              disabled={loading}
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isFree ? "Enroll for Free" : "Enroll Now"}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full gap-2"
              onClick={handleToggleWishlist}
            >
              <Heart
                className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`}
              />
              {wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}
            </Button>
          </div>
        )}

        <div className="space-y-2.5 border-t border-border pt-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <PlayCircle className="h-4 w-4 text-primary" />
            <span>{lessonCount} structured lessons</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 text-primary" />
            <span>{formatDuration(totalDuration)} total learning time</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <span>Full lifetime access & resources</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Award className="h-4 w-4 text-primary" />
            <span>Verified completion certificate</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
