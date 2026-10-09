import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Megaphone, Plus, Trash2 } from "lucide-react";

import { PortalShell } from "@/components/portal/PortalShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { noticesQuery, siteSettingsQuery } from "@/lib/cms";

export const Route = createFileRoute("/_authenticated/website")({
  head: () => ({ meta: [{ title: "Website Content — Springfield School ERP" }] }),
  component: WebsitePage,
});

function SettingsForm() {
  const qc = useQueryClient();
  const settings = useQuery(siteSettingsQuery);
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    if (settings.data) {
      setForm({
        school_name: settings.data.school_name ?? "",
        tagline: settings.data.tagline ?? "",
        about_short: settings.data.about_short ?? "",
        phone: settings.data.phone ?? "",
        whatsapp_number: settings.data.whatsapp_number ?? "",
        email: settings.data.email ?? "",
        address: settings.data.address ?? "",
        principal_name: settings.data.principal_name ?? "",
        principal_message: settings.data.principal_message ?? "",
        affiliation: settings.data.affiliation ?? "",
      });
    }
  }, [settings.data]);

  const save = useMutation({
    mutationFn: async () => {
      if (!settings.data) return;
      const { error } = await supabase
        .from("site_settings")
        .update({ ...form, updated_at: new Date().toISOString() })
        .eq("id", settings.data.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Website settings saved");
      qc.invalidateQueries({ queryKey: ["site_settings"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const field = (key: string, label: string, long = false) => (
    <div className={long ? "sm:col-span-2" : ""}>
      <Label htmlFor={key}>{label}</Label>
      {long ? (
        <Textarea
          id={key}
          rows={3}
          className="mt-1.5"
          value={form[key] ?? ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        />
      ) : (
        <Input
          id={key}
          className="mt-1.5"
          value={form[key] ?? ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        />
      )}
    </div>
  );

  return (
    <div className="surface-card grid gap-5 p-6 sm:grid-cols-2">
      {field("school_name", "School name")}
      {field("tagline", "Tagline")}
      {field("about_short", "Short introduction", true)}
      {field("phone", "Phone")}
      {field("whatsapp_number", "WhatsApp number")}
      {field("email", "Email")}
      {field("address", "Address", true)}
      {field("affiliation", "Affiliation")}
      {field("principal_name", "Principal name")}
      {field("principal_message", "Principal's message", true)}
      <div className="sm:col-span-2">
        <Button onClick={() => save.mutate()} disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}

function NoticesManager() {
  const qc = useQueryClient();
  const notices = useQuery(noticesQuery());
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);

  const refresh = () => qc.invalidateQueries({ queryKey: ["notices"] });

  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("notices").insert({ title, body, is_pinned: pinned });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Notice published");
      setTitle("");
      setBody("");
      setPinned(false);
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notices").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Notice removed");
      refresh();
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
      <div className="surface-card space-y-4 p-6">
        <h2 className="font-semibold">Publish a notice</h2>
        <div>
          <Label htmlFor="n-title">Title</Label>
          <Input id="n-title" className="mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="n-body">Details</Label>
          <Textarea id="n-body" rows={4} className="mt-1.5" value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        <div className="flex items-center gap-3">
          <Switch id="n-pin" checked={pinned} onCheckedChange={setPinned} />
          <Label htmlFor="n-pin">Pin to top</Label>
        </div>
        <Button onClick={() => create.mutate()} disabled={!title.trim() || create.isPending}>
          <Plus className="size-4" /> Publish
        </Button>
      </div>

      <div className="space-y-3">
        {notices.data?.length ? (
          notices.data.map((n) => (
            <article key={n.id} className="surface-card flex items-start gap-3 p-4">
              <Megaphone className="mt-0.5 size-4 text-primary" />
              <div className="flex-1">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.body}</p>
              </div>
              <Button variant="ghost" size="icon" aria-label="Delete notice" onClick={() => remove.mutate(n.id)}>
                <Trash2 className="size-4" />
              </Button>
            </article>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No notices yet.</p>
        )}
      </div>
    </div>
  );
}

function WebsitePage() {
  return (
    <PortalShell title="Website Content" description="Changes here update the public school website instantly.">
      <Tabs defaultValue="settings">
        <TabsList>
          <TabsTrigger value="settings">School details</TabsTrigger>
          <TabsTrigger value="notices">Notices</TabsTrigger>
        </TabsList>
        <TabsContent value="settings" className="mt-5">
          <SettingsForm />
        </TabsContent>
        <TabsContent value="notices" className="mt-5">
          <NoticesManager />
        </TabsContent>
      </Tabs>
    </PortalShell>
  );
}
