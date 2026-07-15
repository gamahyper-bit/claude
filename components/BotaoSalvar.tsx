"use client";

import { useFormStatus } from "react-dom";

export function BotaoSalvar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={
        className ??
        "rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white active:bg-emerald-700 disabled:opacity-50"
      }
    >
      {pending ? "Salvando..." : children}
    </button>
  );
}
