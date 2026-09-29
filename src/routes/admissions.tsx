import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";

import { PublicShell, PageHeader } from "@/components/site/PublicShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { supabase } from "@/integrations/supabase/client";
import { classesQuery } from "@/lib/academics";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/admissions")({
  head: () => ({
    meta: [
      { title: "Admissions 2026–27 — Springfield International School" },
      {
        name: "description",
        content:
          "Admission process, eligibility and enquiry form for Nursery to Grade 9 at Springfield International School.",
      },
      { property: "og:title", content: "Admissions 2026–27" },
      { property: "og:description", content: "Apply to Springfield International School." },
    ],
  }),
  component: AdmissionsPage,
});

const schema = z.object({
  student_name: z.string().min(2, "Please enter the student's name"),
  parent_name: z.string().min(2, "Please enter the parent or guardian name"),
  phone: z.string().min(7, "Please enter a contact number"),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  grade_applying: z.string().min(1, "Select a grade"),
  message: z.string().max(1000).optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

const STEPS = [
  ["Submit an enquiry", "Share a few details and our admissions team will call you back."],
  ["Campus visit", "Tour the campus and meet the section head for your child's grade."],
  ["Interaction", "An age-appropriate interaction or assessment with the student and parents."],
  ["Offer & enrolment", "Receive the offer letter, complete documentation and pay the first term fee."],
];

function AdmissionsPage() {
  const classes = useQuery(classesQuery);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      student_name: "",
      parent_name: "",
      phone: "",
      email: "",
      grade_applying: "",
      message: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const { error } = await supabase.from("admission_enquiries").insert({
        student_name: values.student_name,
        parent_name: values.parent_name,
        phone: values.phone,
        email: values.email || null,
        grade_applying: values.grade_applying,
        message: values.message || null,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Enquiry submitted", {
        description: "Our admissions team will contact you within two working days.",
      });
      form.reset();
    },
    onError: (error: Error) =>
      toast.error("Could not submit enquiry", { description: error.message }),
  });

  return (
    <PublicShell>
      <PageHeader
        eyebrow="Admissions 2026–27"
        title="Join Springfield"
        description="Applications are open from Nursery to Grade 9. Seats are limited and allocated on a rolling basis."
      />

      <section className="container-page grid gap-12 py-20 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className="font-display text-2xl font-semibold">How admission works</h2>
          <span className="gold-rule mt-4" />
          <ol className="mt-8 space-y-6">
            {STEPS.map(([title, body], i) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy font-semibold text-navy-foreground">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{body}</span>
                </span>
              </li>
            ))}
          </ol>

          <div className="surface-card mt-10 space-y-3 bg-accent p-6 text-sm">
            <p className="flex gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              Birth certificate and previous report card required at enrolment.
            </p>
            <p className="flex gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              Sibling and staff-ward preference applies within the same admission cycle.
            </p>
          </div>
        </div>

        <div className="surface-card p-8">
          <h2 className="font-display text-2xl font-semibold">Admission enquiry</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Fill in the form and we will reach out to schedule your campus visit.
          </p>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((v) => mutation.mutate(v))}
              className="mt-6 grid gap-5 sm:grid-cols-2"
            >
              <FormField
                control={form.control}
                name="student_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student name</FormLabel>
                    <FormControl>
                      <Input placeholder="Aarav Sharma" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="parent_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parent / guardian</FormLabel>
                    <FormControl>
                      <Input placeholder="Neha Sharma" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="+91 98765 43210" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email (optional)</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="you@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="grade_applying"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Grade applying for</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a grade" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {classes.data?.map((c) => (
                          <SelectItem key={c.id} value={c.name}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Message (optional)</FormLabel>
                    <FormControl>
                      <Textarea rows={4} placeholder="Anything we should know?" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                size="lg"
                className="sm:col-span-2"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? "Submitting…" : "Submit enquiry"}
              </Button>
            </form>
          </Form>
        </div>
      </section>
    </PublicShell>
  );
}
