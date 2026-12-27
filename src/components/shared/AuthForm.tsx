"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn, signUp } from "@/lib/auth-client";
import { getMe, dashboardPathFor } from "@/lib/api";
import { toast } from "@/lib/theme";

const inputCls = "h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary";
const passwordRule = z.string().min(6, "Password must be at least 6 characters.").regex(/[A-Z]/, "Password needs at least one uppercase letter.").regex(/[a-z]/, "Password needs at least one lowercase letter.");

const loginSchema = z.object({ email: z.string().email("Enter a valid email."), password: z.string().min(1, "Password is required.") });
const registerSchema = z.object({
  name: z.string().min(2, "Name is required."),
  email: z.string().email("Enter a valid email."),
  password: passwordRule,
  image: z.string().url("Enter a valid image URL, or leave blank.").or(z.literal("")).optional(),
  accountType: z.enum(["user", "seller"]),
  businessName: z.string().optional(),
});
type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [accountType, setAccountType] = useState<"user" | "seller">("user");
  const loginForm = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });
  const registerForm = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), defaultValues: { accountType: "user" } });
  const err = (m?: string) => m ? <p className="mt-1 text-xs text-red-600">{m}</p> : null;

  async function goDashboard() {
    try { const me = await getMe(); router.push(dashboardPathFor(me?.role)); }
    catch { router.push("/dashboard/user"); }
  }
  async function onLogin(v: LoginValues) {
    setBusy(true);
    const { error } = await signIn.email({ email: v.email, password: v.password });
    setBusy(false);
    if (error) { toast(error.message || "Login failed. Check your email and password.", false); return; }
    toast("Welcome back to Bechedaw.com!"); await goDashboard();
  }
  async function onRegister(v: RegisterValues) {
    setBusy(true);
    const { error } = await signUp.email({
      name: v.name, email: v.email, password: v.password,
      ...(v.image ? { image: v.image } : {}),
      role: v.accountType, businessName: v.businessName || undefined,
    } as Parameters<typeof signUp.email>[0]);
    setBusy(false);
    if (error) { toast(error.message || "Registration failed.", false); return; }
    toast(v.accountType === "seller" ? "Seller account created — your application is pending admin approval." : "Account created. Welcome to Bechedaw.com!");
    await goDashboard();
  }
  const google = async () => { await signIn.social({ provider: "google", callbackURL: "/" }); };

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border bg-card p-7 shadow-sm">
      <h1 className="text-2xl font-extrabold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{mode === "login" ? "Login to buy, sell, and track your orders on Bechedaw.com." : "Join Bechedaw.com as a buyer or a seller."}</p>
      <button type="button" onClick={google} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg border font-bold hover:bg-muted">
        <span className="font-extrabold text-[#EA4335]">G</span> Continue with Google
      </button>
      <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or with email<span className="h-px flex-1 bg-border" /></div>

      {mode === "login" ? (
        <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4" noValidate>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Email</span><input {...loginForm.register("email")} type="email" placeholder="you@example.com" autoComplete="email" className={inputCls} />{err(loginForm.formState.errors.email?.message)}</label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Password</span><input {...loginForm.register("password")} type="password" placeholder="••••••" autoComplete="current-password" className={inputCls} />{err(loginForm.formState.errors.password?.message)}</label>
          <button disabled={busy} className="h-11 w-full rounded-lg bg-primary font-bold text-white hover:bg-[#14532D] disabled:opacity-60">{busy ? "Logging in…" : "Login"}</button>
        </form>
      ) : (
        <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4" noValidate>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Full name</span><input {...registerForm.register("name")} placeholder="Your name" autoComplete="name" className={inputCls} />{err(registerForm.formState.errors.name?.message)}</label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Email</span><input {...registerForm.register("email")} type="email" placeholder="you@example.com" autoComplete="email" className={inputCls} />{err(registerForm.formState.errors.email?.message)}</label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Password</span><input {...registerForm.register("password")} type="password" placeholder="Min. 6 chars, upper + lower case" autoComplete="new-password" className={inputCls} />{err(registerForm.formState.errors.password?.message)}</label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Profile image URL <span className="font-normal text-muted-foreground">(optional)</span></span><input {...registerForm.register("image")} placeholder="https://…" className={inputCls} /></label>
          <div>
            <span className="mb-1.5 block text-sm font-semibold">Account type</span>
            <div className="grid grid-cols-2 gap-2">
              {(["user", "seller"] as const).map((t) => (
                <button key={t} type="button" onClick={() => { setAccountType(t); registerForm.setValue("accountType", t); }} className={`rounded-lg border px-3 py-2.5 text-sm font-bold ${accountType === t ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground"}`}>{t === "user" ? "🛍️ Buyer" : "🏪 Seller"}</button>
              ))}
            </div>
            {accountType === "seller" && <p className="mt-2 rounded-lg bg-accent px-3 py-2 text-xs text-accent-foreground">Sellers are reviewed by an admin before they can create listings.</p>}
          </div>
          {accountType === "seller" && (
            <label className="block"><span className="mb-1.5 block text-sm font-semibold">Business name</span><input {...registerForm.register("businessName")} placeholder="e.g. Rahim's Gadgets" className={inputCls} /></label>
          )}
          <button disabled={busy} className="h-11 w-full rounded-lg bg-primary font-bold text-white hover:bg-[#14532D] disabled:opacity-60">{busy ? "Creating account…" : "Register"}</button>
        </form>
      )}
      <div className="mt-5 text-center text-sm text-muted-foreground">
        {mode === "login" ? "New to Bechedaw?" : "Already have an account?"}{" "}
        <Link href={mode === "login" ? "/register" : "/login"} className="font-bold text-primary hover:underline">{mode === "login" ? "Create an account" : "Go to login"}</Link>
      </div>
    </div>
  );
}
