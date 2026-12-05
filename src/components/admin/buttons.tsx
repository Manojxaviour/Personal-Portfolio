"use client";

import { useTransition } from "react";
import { Loader2 } from "lucide-react";

/** A small button that runs a server action, optionally asking first. */
export function ActionButton({
  action,
  confirm: question,
  className = "",
  title,
  children,
}: {
  action: () => Promise<unknown>;
  confirm?: string;
  className?: string;
  title?: string;
  children: React.ReactNode;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={pending}
      className={`inline-flex items-center justify-center gap-1.5 disabled:opacity-50 ${className}`}
      onClick={() => {
        if (question && !window.confirm(question)) return;
        start(async () => {
          await action();
        });
      }}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : children}
    </button>
  );
}
