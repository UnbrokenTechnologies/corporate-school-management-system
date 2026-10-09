import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";

import heroImage from "@/assets/hero-campus.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — Springfield International School" },
      {
        name: "description",
        content: "Securely recover access to your Springfield International School portal account.",
      },
      { property: "og:title", content: "Reset Your Portal Password" },
      {
        property: "og:description",
        content: "Recover secure access to your Springfield International School account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

const emailSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

const passwordSchema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type PageMode = "checking" | "request" | "sent" | "recovery" | "invalid" | "complete";

function ResetPasswordPage() {
  const [mode, setMode] = useState<PageMode>("checking");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const emailForm = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });
  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  useEffect(() => {
    let active = true;
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const queryParams = new URLSearchParams(window.location.search);
    const hasRecoveryMarker =
      hashParams.get("type") === "recovery" ||
      hashParams.has("error_code") ||
      queryParams.has("code") ||
      queryParams.get("flow") === "recovery" ||
      window.sessionStorage.getItem("portal-password-recovery-requested") === "1";
    const verifiedAt = Number(
      window.sessionStorage.getItem("portal-password-recovery-verified-at"),
    );
    const recoveryVerifiedRecently =
      Number.isFinite(verifiedAt) && verifiedAt > 0 && Date.now() - verifiedAt < 10 * 60 * 1000;

    if (!hasRecoveryMarker) {
      setMode("request");
      return () => {
        active = false;
      };
    }

    let invalidLinkTimer: number | undefined;
    if (!recoveryVerifiedRecently) {
      invalidLinkTimer = window.setTimeout(() => {
        if (active) {
          setMode("invalid");
          window.sessionStorage.removeItem("portal-password-recovery-requested");
        }
      }, 5000);
    }
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && active) {
        window.sessionStorage.setItem("portal-password-recovery-verified-at", String(Date.now()));
        window.sessionStorage.removeItem("portal-password-recovery-requested");
        if (invalidLinkTimer !== undefined) window.clearTimeout(invalidLinkTimer);
        setMode(session ? "recovery" : "invalid");
      }
    });

    if (recoveryVerifiedRecently) {
      void supabase.auth.getSession().then(({ data: sessionData, error }) => {
        if (!active || error || !sessionData.session) {
          if (active) setMode("invalid");
          return;
        }
        if (active) setMode("recovery");
      });
    }

    return () => {
      active = false;
      data.subscription.unsubscribe();
      if (invalidLinkTimer !== undefined) window.clearTimeout(invalidLinkTimer);
    };
  }, []);

  async function handleRequest(values: z.infer<typeof emailSchema>) {
    setBusy(true);
    window.sessionStorage.removeItem("portal-password-recovery-requested");
    window.sessionStorage.removeItem("portal-password-recovery-verified-at");
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/reset-password?flow=recovery`,
    });
    setBusy(false);
    if (error) {
      toast.error("Unable to send recovery email", { description: error.message });
      return;
    }
    setMode("sent");
  }

  async function handlePasswordUpdate(values: z.infer<typeof passwordSchema>) {
    if (mode !== "recovery") return;
    const verifiedAt = Number(
      window.sessionStorage.getItem("portal-password-recovery-verified-at"),
    );
    if (!Number.isFinite(verifiedAt) || Date.now() - verifiedAt >= 10 * 60 * 1000) {
      setMode("invalid");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    setBusy(false);
    if (error) {
      toast.error("Password could not be updated", { description: error.message });
      return;
    }

    await supabase.auth.signOut();
    window.sessionStorage.removeItem("portal-password-recovery-verified-at");
    window.history.replaceState(null, "", window.location.pathname);
    setMode("complete");
  }

  const title =
    mode === "recovery"
      ? "Choose a new password"
      : mode === "sent"
        ? "Check your inbox"
        : mode === "complete"
          ? "Password updated"
          : mode === "invalid"
            ? "Recovery link expired"
            : "Recover your account";

  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary p-3 sm:p-6 lg:p-10">
      <div className="rise-in flex w-full max-w-5xl flex-col overflow-hidden border border-border/70 bg-card shadow-portal md:min-h-[624px] md:flex-row md:rounded-3xl">
        <aside className="relative hidden overflow-hidden bg-navy text-navy-foreground md:flex md:w-[46%] md:flex-col md:justify-between md:p-12">
          <img
            src={heroImage}
            alt="Springfield International School campus"
            className="absolute inset-0 size-full object-cover opacity-45"
          />
          <div className="panel-sheen absolute inset-0" />
          <div className="navy-grid absolute inset-0" />
          <div className="relative z-10 flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-xl border border-navy-foreground/20 bg-navy-foreground/10 backdrop-blur-md">
              <GraduationCap className="size-6 text-gold" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-[0.95rem] font-semibold leading-tight">
                Springfield International
              </span>
              <span className="portal-label mt-1 text-navy-foreground/70">School Portal</span>
            </span>
          </div>

          <div className="relative z-10">
            <span className="gold-rule mb-6" />
            <h2 className="font-display text-[2.6rem] leading-[1.08] font-semibold">
              Your account, <span className="text-gold italic">secured.</span>
            </h2>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-navy-foreground/85">
              Restore access through the email address registered with your school portal.
            </p>
          </div>

          <div className="relative z-10 border-t border-navy-foreground/15 pt-6">
            <p className="flex items-center gap-2 text-[0.68rem] font-bold tracking-[0.16em] text-navy-foreground/80 uppercase">
              <ShieldCheck className="size-4 text-gold" />
              Secure account recovery
            </p>
            <p className="mt-2 text-[0.68rem] tracking-[0.16em] text-navy-foreground/60 uppercase">
              Authorised personnel only
            </p>
          </div>
        </aside>

        <section className="flex w-full flex-col justify-center bg-card p-6 sm:p-10 md:w-[54%] md:p-14">
          <div className="mx-auto w-full max-w-[340px]">
            <div className="mb-8 flex flex-col items-center gap-3 md:hidden">
              <span className="grid size-14 place-items-center rounded-2xl bg-navy shadow-plaque">
                <GraduationCap className="size-7 text-gold" />
              </span>
              <span className="text-center">
                <span className="block font-display text-base font-semibold text-card-foreground">
                  Springfield International
                </span>
                <span className="portal-label mt-1">School Portal</span>
              </span>
            </div>

            <p className="portal-label text-center md:text-left">Secure Gateway</p>
            <h1 className="mt-3 font-display text-[1.9rem] leading-tight font-semibold text-card-foreground">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {mode === "request" && "We’ll email you a secure link to choose a new password."}
              {mode === "sent" &&
                "If an account exists for that email address, a password recovery link is on its way."}
              {mode === "recovery" && "Enter and confirm your new portal password."}
              {mode === "complete" && "Your password has been changed. Sign in with your new password."}
              {mode === "invalid" &&
                "This link is invalid or has expired. Request a fresh recovery email to continue."}
              {mode === "checking" && "Verifying your secure recovery link…"}
            </p>

            <div className="mt-8">
              {mode === "request" && (
                <Form {...emailForm}>
                  <form
                    onSubmit={emailForm.handleSubmit(handleRequest)}
                    className="space-y-5"
                    noValidate
                  >
                    <FormField
                      control={emailForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="portal-label">Registered Email</FormLabel>
                          <div className="relative">
                            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                            <FormControl>
                              <Input
                                type="email"
                                autoComplete="email"
                                placeholder="name@school.edu"
                                className="portal-input pl-10"
                                {...field}
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      variant="corporate"
                      disabled={busy}
                      className="h-12 w-full rounded-xl text-[0.8rem] font-bold uppercase"
                    >
                      {busy ? "Sending link…" : "Send recovery link"}
                    </Button>
                  </form>
                </Form>
              )}

              {mode === "recovery" && (
                <Form {...passwordForm}>
                  <form
                    onSubmit={passwordForm.handleSubmit(handlePasswordUpdate)}
                    className="space-y-5"
                    noValidate
                  >
                    <PasswordField
                      control={passwordForm.control}
                      name="password"
                      label="New Password"
                      shown={showPassword}
                      onToggle={() => setShowPassword((shown) => !shown)}
                    />
                    <PasswordField
                      control={passwordForm.control}
                      name="confirmPassword"
                      label="Confirm New Password"
                      shown={showConfirmation}
                      onToggle={() => setShowConfirmation((shown) => !shown)}
                    />
                    <Button
                      type="submit"
                      variant="corporate"
                      disabled={busy}
                      className="h-12 w-full rounded-xl text-[0.8rem] font-bold uppercase"
                    >
                      {busy ? "Updating password…" : "Update password"}
                    </Button>
                  </form>
                </Form>
              )}

              {mode === "sent" && (
                <div className="flex items-start gap-3 rounded-xl border border-border bg-secondary p-4 text-sm text-card-foreground">
                  <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
                  <p>Check your inbox and follow the link to set a new password.</p>
                </div>
              )}

              {mode === "complete" && (
                <div className="flex items-start gap-3 rounded-xl border border-border bg-secondary p-4 text-sm text-card-foreground">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  <p>Your account is ready to use with the new password.</p>
                </div>
              )}

              {mode === "checking" && (
                <div className="h-12 animate-pulse rounded-xl bg-secondary" aria-hidden="true" />
              )}

              <div className="mt-7 border-t border-border/70 pt-6">
                {mode === "complete" ? (
                  <Button asChild variant="corporate" className="h-11 w-full rounded-xl">
                    <Link to="/auth">Return to sign in</Link>
                  </Button>
                ) : mode === "sent" ? (
                  <Link
                    to="/auth"
                    className="flex items-center justify-center gap-2 text-sm font-semibold text-primary hover:underline"
                  >
                    <ArrowLeft className="size-4" /> Back to sign in
                  </Link>
                ) : mode === "invalid" ? (
                  <Button
                    type="button"
                    variant="corporate"
                    className="h-11 w-full rounded-xl"
                    onClick={() => {
                      window.sessionStorage.removeItem("portal-password-recovery-requested");
                      window.history.replaceState(null, "", window.location.pathname);
                      setMode("request");
                    }}
                  >
                    Request a new link
                  </Button>
                ) : (
                  <Link
                    to="/auth"
                    className="flex items-center justify-center gap-2 text-sm font-semibold text-primary hover:underline"
                  >
                    <ArrowLeft className="size-4" /> Back to sign in
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function PasswordField({
  control,
  name,
  label,
  shown,
  onToggle,
}: {
  control: ReturnType<typeof useForm<z.infer<typeof passwordSchema>>>["control"];
  name: "password" | "confirmPassword";
  label: string;
  shown: boolean;
  onToggle: () => void;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="portal-label">{label}</FormLabel>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <FormControl>
              <Input
                type={shown ? "text" : "password"}
                autoComplete={name === "password" ? "new-password" : "new-password"}
                placeholder="At least 6 characters"
                className="portal-input pl-10 pr-11"
                {...field}
              />
            </FormControl>
            <button
              type="button"
              onClick={onToggle}
              aria-label={shown ? "Hide password" : "Show password"}
              aria-pressed={shown}
              className={cn(
                "absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-lg",
                "text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              )}
            >
              {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}