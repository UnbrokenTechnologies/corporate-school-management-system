import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";

import heroImage from "@/assets/hero-campus.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Portal Login — Springfield International School" },
      {
        name: "description",
        content:
          "Secure sign-in for staff, teachers, students and parents of Springfield International School.",
      },
      { property: "og:title", content: "Portal Login" },
      {
        property: "og:description",
        content: "Secure sign-in for the school portals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const signInSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const signUpSchema = signInSchema.extend({
  full_name: z.string().min(2, "Enter your full name"),
});

function AuthPage() {
  const navigate = useNavigate();
  const { session, loading } = useSession();
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("signin");
  const [revealSignIn, setRevealSignIn] = useState(false);
  const [revealSignUp, setRevealSignUp] = useState(false);

  useEffect(() => {
    if (!loading && session) navigate({ to: "/dashboard", replace: true });
  }, [loading, session, navigate]);

  const signInForm = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const signUpForm = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { full_name: "", email: "", password: "" },
  });

  async function handleSignIn(values: z.infer<typeof signInSchema>) {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword(values);
    setBusy(false);
    if (error) {
      toast.error("Sign in failed", { description: error.message });
      return;
    }
    toast.success("Welcome back");
    navigate({ to: "/dashboard", replace: true });
  }

  async function handleSignUp(values: z.infer<typeof signUpSchema>) {
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: values.full_name },
      },
    });
    setBusy(false);
    if (error) {
      toast.error("Sign up failed", { description: error.message });
      return;
    }
    if (!data.session) {
      toast.success("Check your email", {
        description: "Confirm your address to activate your account.",
      });
      return;
    }
    navigate({ to: "/dashboard", replace: true });
  }

  const signingIn = tab === "signin";

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-3 sm:p-6 lg:p-10">
      <div className="rise-in flex w-full max-w-5xl flex-col overflow-hidden border border-border/70 bg-card shadow-portal md:min-h-[624px] md:flex-row md:rounded-3xl">
        {/* Institutional panel */}
        <div className="relative hidden overflow-hidden bg-navy text-navy-foreground md:flex md:w-[46%] md:flex-col md:justify-between md:p-12">
          <img
            src={heroImage}
            alt="Springfield campus"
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
              <span className="portal-label mt-1 text-navy-foreground/70">
                School Portal
              </span>
            </span>
          </div>

          <div className="relative z-10">
            <span className="gold-rule mb-6" />
            <h2 className="font-display text-[2.6rem] leading-[1.08] font-semibold">
              Excellence in{" "}
              <span className="text-gold italic">Education.</span>
            </h2>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-navy-foreground/85">
              One secure gateway for administrators, teachers, students and
              parents — each with exactly the access their role requires.
            </p>
          </div>

          <div className="relative z-10 border-t border-navy-foreground/15 pt-6">
            <p className="flex items-center gap-2 text-[0.68rem] font-bold tracking-[0.16em] text-navy-foreground/80 uppercase">
              <ShieldCheck className="size-4 text-gold" />
              Role-based access control
            </p>
            <p className="mt-2 text-[0.68rem] tracking-[0.16em] text-navy-foreground/60 uppercase">
              Authorised personnel only
            </p>
          </div>
        </div>

        {/* Form panel */}
        <div className="flex w-full flex-col justify-center bg-card p-6 sm:p-10 md:w-[54%] md:p-14">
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

            <p className="portal-label text-center md:text-left">
              Secure Gateway
            </p>
            <h1 className="mt-3 font-display text-[1.9rem] leading-tight font-semibold text-card-foreground">
              {signingIn ? "Portal login" : "Create your account"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {signingIn
                ? "Enter your credentials to continue."
                : "Portal accounts are issued by the school office."}
            </p>

            <Tabs value={tab} onValueChange={setTab} className="mt-8">
              <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-2xl border border-border/70 bg-secondary p-1">
                <TabsTrigger value="signin" className="portal-trigger">
                  Sign in
                </TabsTrigger>
                <TabsTrigger value="signup" className="portal-trigger">
                  Create account
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="mt-7">
                <Form {...signInForm}>
                  <form
                    onSubmit={signInForm.handleSubmit(handleSignIn)}
                    className="space-y-5"
                    noValidate
                  >
                    <FormField
                      control={signInForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="portal-label">
                            Institutional Email
                          </FormLabel>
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

                    <FormField
                      control={signInForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between gap-3">
                            <FormLabel className="portal-label">Password</FormLabel>
                            <Link
                              to="/reset-password"
                              className="text-xs font-semibold text-primary transition-colors hover:text-navy"
                            >
                              Forgot password?
                            </Link>
                          </div>
                          <div className="relative">
                            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                            <FormControl>
                              <Input
                                type={revealSignIn ? "text" : "password"}
                                autoComplete="current-password"
                                placeholder="••••••••"
                                className="portal-input pl-10 pr-11"
                                {...field}
                              />
                            </FormControl>
                            <RevealButton
                              shown={revealSignIn}
                              onToggle={() => setRevealSignIn((v) => !v)}
                            />
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      variant="corporate"
                      disabled={busy}
                      className="h-12 w-full rounded-xl text-[0.8rem] font-bold tracking-[0.08em] uppercase"
                    >
                      {busy ? "Signing in…" : "Access Dashboard"}
                    </Button>
                  </form>
                </Form>
              </TabsContent>

              <TabsContent value="signup" className="mt-7">
                <Form {...signUpForm}>
                  <form
                    onSubmit={signUpForm.handleSubmit(handleSignUp)}
                    className="space-y-5"
                    noValidate
                  >
                    <FormField
                      control={signUpForm.control}
                      name="full_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="portal-label">Full Name</FormLabel>
                          <div className="relative">
                            <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                            <FormControl>
                              <Input
                                autoComplete="name"
                                placeholder="As it appears on school records"
                                className="portal-input pl-10"
                                {...field}
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={signUpForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="portal-label">Email</FormLabel>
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

                    <FormField
                      control={signUpForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="portal-label">Password</FormLabel>
                          <div className="relative">
                            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                            <FormControl>
                              <Input
                                type={revealSignUp ? "text" : "password"}
                                autoComplete="new-password"
                                placeholder="At least 6 characters"
                                className="portal-input pl-10 pr-11"
                                {...field}
                              />
                            </FormControl>
                            <RevealButton
                              shown={revealSignUp}
                              onToggle={() => setRevealSignUp((v) => !v)}
                            />
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      variant="corporate"
                      disabled={busy}
                      className="h-12 w-full rounded-xl text-[0.8rem] font-bold tracking-[0.08em] uppercase"
                    >
                      {busy ? "Creating account…" : "Create Account"}
                    </Button>
                  </form>
                </Form>
              </TabsContent>
            </Tabs>

            <div className="mt-9 border-t border-border/70 pt-6">
              <p className="text-center text-xs text-muted-foreground">
                {signingIn ? "Can’t access your account? " : "Prefer assistance? "}
                <Link
                  to="/contact"
                  className="font-semibold text-primary hover:underline"
                >
                  Contact the school office
                </Link>
              </p>
              <div className="mt-5 flex justify-center">
                <Link
                  to="/"
                  className="group inline-flex items-center text-[0.68rem] font-bold tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:text-navy"
                >
                  <ArrowLeft className="mr-2 size-3.5 transition-transform group-hover:-translate-x-1" />
                  Back to school website
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RevealButton({
  shown,
  onToggle,
}: {
  shown: boolean;
  onToggle: () => void;
}) {
  return (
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
  );
}
