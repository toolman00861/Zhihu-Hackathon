import { Suspense } from "react";
import type { Metadata } from "next";
import { ReviewScreen } from "@/components/review-screen";

export const metadata: Metadata = { title: "结果复盘 · 渡海" };

export default function ReviewPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">正在加载复盘页…</p>}>
      <ReviewScreen />
    </Suspense>
  );
}
