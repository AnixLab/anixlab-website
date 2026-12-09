// app/global-error.ts

// Error boundaries must be Client Components
"use client";
import GlobalErrorLayout from "@/components/errors/GlobalErrorLayout";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <GlobalErrorLayout error={error} reset={reset} />;
}
