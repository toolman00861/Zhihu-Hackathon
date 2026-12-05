"use client";

import { useState } from "react";
import { InfoIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { PUBLIC_EVIDENCE_CARDS, TEST_DATA_LABEL, type EvidenceRecord } from "@/lib/test-params";

export function SourceMark({
  title,
  rows,
  evidenceIds,
}: {
  title: string;
  rows?: { label: string; value: string }[];
  evidenceIds?: string[];
}) {
  const [open, setOpen] = useState(false);
  const cards: EvidenceRecord[] = evidenceIds
    ? PUBLIC_EVIDENCE_CARDS.filter((c) => evidenceIds.includes(c.id))
    : PUBLIC_EVIDENCE_CARDS;

  return (
    <>
      <button
        type="button"
        className="inline-flex h-6 items-center gap-1 rounded-full border px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label={`查看${title}的数据来源与证据卡`}
        onClick={() => setOpen(true)}
      >
        <InfoIcon className="size-3" />
        <span>来源依据</span>
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>{title} · 来源与边界披露</SheetTitle>
            <SheetDescription>
              查看来源不会改变经营状态，也不会推进模拟时间。以下只展示当前公开可见证据记录。
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 px-4 pb-6 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{TEST_DATA_LABEL}</Badge>
              <span className="text-xs text-muted-foreground">
                严禁将合成案例或测试参数宣传为真实店铺历史或收益承诺
              </span>
            </div>

            {rows && rows.length > 0 ? (
              <dl className="divide-y rounded-xl border">
                {rows.map((row) => (
                  <div key={row.label} className="grid grid-cols-[7.5rem_1fr] gap-3 px-3 py-2.5">
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className="flex flex-col gap-3">
              <p className="text-xs font-medium text-muted-foreground">公开证据卡（ARCHIVE-V1.0 / DELIVERY-V1.0）</p>
              {cards.map((card) => (
                <article key={card.id} className="rounded-xl border p-3 text-xs leading-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-sm">{card.paramName}</span>
                    <Badge variant="secondary">{card.evidenceType}</Badge>
                  </div>
                  <p className="mt-1.5 font-medium text-foreground">{card.valueLabel}</p>
                  <div className="mt-2 grid gap-1 text-muted-foreground sm:grid-cols-2">
                    <p>发布/来源：{card.publisher}</p>
                    <p>记录日期：{card.recordedDate}</p>
                    <p>适用对象：{card.applicableTo}</p>
                    <p>审批状态：{card.approvalStatus}</p>
                  </div>
                  <p className="mt-1.5 text-muted-foreground">使用限制：{card.usageLimit}</p>
                </article>
              ))}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
