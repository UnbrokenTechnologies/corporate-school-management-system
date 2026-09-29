import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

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
import { siteSettingsQuery } from "@/lib/cms";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — Springfield International School" },
      {
        name: "description",
        content:
          "School address, phone, email and office hours. Send a message to the Springfield front office.",
      },
      { property: "og:title", content: "Contact Springfield International School" },
      { property: "og:description", content: "Address, phone, email and office hours." },
    ],
  }),
  component: ContactPage,
});

const schema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  subject: z.string().optional().or(z.literal("")),
  message: z.string().min(5, "Please write your message"),
});

type FormValues = z.infer<typeof schema>;

function ContactPage() {
  const settings = useQuery(siteSettingsQuery);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "" },
  });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const { error } = await supabase.from("contact_messages").insert({
        name: values.name,
        email: values.email || null,
        phone: values.phone || null,
        subject: values.subject || null,
        message: values.message,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Message sent", { description: "The front office will respond shortly." });
      form.reset();
    },
    onError: (error: Error) => toast.error("Could not send message", { description: error.message }),
  });

  return (
    <PublicShell>
      <PageHeader
        eyebrow="Get in touch"
        title="Contact Us"
        description="Our front office is happy to help with admissions, transport, fees and general queries."
      />

      <section className="container-page grid gap-12 py-20 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-5">
          {[
            { icon: MapPin, label: "Address", value: settings.data?.address },
            { icon: Phone, label: "Phone", value: settings.data?.phone },
            { icon: Mail, label: "Email", value: settings.data?.email },
            { icon: Clock, label: "Office hours", value: "Monday – Saturday, 8:00 AM – 4:00 PM" },
          ].map((item) => (
            <div key={item.label} className="surface-card flex gap-4 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy text-gold">
                <item.icon className="size-5" />
              </span>
              <span>
                <span className="block text-xs text-muted-foreground">{item.label}</span>
                <span className="block text-sm font-medium">{item.value}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="surface-card p-8">
          <h2 className="font-display text-2xl font-semibold">Send a message</h2>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((v) => mutation.mutate(v))}
              className="mt-6 grid gap-5 sm:grid-cols-2"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your name</FormLabel>
                    <FormControl>
                      <Input {...field} />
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
                      <Input {...field} />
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
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Message</FormLabel>
                    <FormControl>
                      <Textarea rows={5} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" size="lg" className="sm:col-span-2" disabled={mutation.isPending}>
                {mutation.isPending ? "Sending…" : "Send message"}
              </Button>
            </form>
          </Form>
        </div>
      </section>
    </PublicShell>
  );
}
