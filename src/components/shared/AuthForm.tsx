"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import { toast } from "@/lib/theme";

const inputCls =
  "h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary";

export default function AuthForm({
  mode,
  footer,
  children,
}: {
  mode: "login" | "register";
  footer: ReactNode;
  children?: ReactNode;
}) {
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast("Accounts are not active yet — authentication arrives in the next phase.");
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border bg-card p-7 shadow-sm">
      <h1 className="text-2xl font-extrabold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {mode === "login"
          ? "Login is not active yet in this Phase 1 foundation."
          : "Registration opens in the next phase. For now, browse freely!"}
      </p>

      <p className="mt-4 flex items-start gap-2 rounded-lg bg-primary/10 px-3 py-2.5 text-xs font-medium text-primary">
        <Info className="mt-0.5 size-4 shrink-0" />
        UI only for now — no account is created and no credentials are stored.
      </p>

      <form onSubmit={submit} className="mt-5 space-y-4">
        {mode === "register" && (
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Full name</span>
            <input required name="name" placeholder="Your name" className={inputCls} autoComplete="name" />
          </label>
        )}
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Email</span>
          <input required type="email" name="email" placeholder="you@example.com" className={inputCls} autoComplete="email" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Password</span>
          <input required type="password" name="password" placeholder="••••••••" className={inputCls} autoComplete={mode === "login" ? "current-password" : "new-password"} />
        </label>
        {children}
        <button
          type="submit"
          className="h-11 w-full rounded-lg bg-primary font-bold text-white hover:opacity-90"
        >
          {mode === "login" ? "Login (soon)" : "Register (soon)"}
        </button>
      </form>

      <div className="mt-5 text-center text-sm text-muted-foreground">
        {footer}{" "}
        <Link href={mode === "login" ? "/register" : "/login"} className="font-bold text-primary hover:underline">
          {mode === "login" ? "Create an account" : "Go to login"}
        </Link>
      </div>
    </div>
  );
}
