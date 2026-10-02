import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Inbox } from "lucide-react";

import { PortalShell } from "@/components/portal/PortalShell";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { contactMessagesQuery, enquiriesQuery } from "@/lib/academics";

export const Route = createFileRoute("/_authenticated/enquiries")({
  head: () => ({ meta: [{ title: "Enquiries — Springfield School ERP" }] }),
  component: EnquiriesPage,
});

const STATUSES = ["new", "contacted", "visit_scheduled", "admitted", "closed"];

function Empty({ label }: { label: string }) {
  return (
    <div className="surface-card grid place-items-center gap-2 p-14 text-center">
      <Inbox className="size-8 text-muted-foreground" />
      <p className="font-semibold">{label}</p>
    </div>
  );
}

function EnquiriesPage() {
  const qc = useQueryClient();
  const enquiries = useQuery(enquiriesQuery);
  const messages = useQuery(contactMessagesQuery);

  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("admission_enquiries").update({ status }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Status updated");
      qc.invalidateQueries({ queryKey: ["admission_enquiries"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <PortalShell title="Enquiries & Messages" description="Leads from the admissions and contact forms on the website.">
      <Tabs defaultValue="admissions">
        <TabsList>
          <TabsTrigger value="admissions">Admissions ({enquiries.data?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="messages">Contact messages ({messages.data?.length ?? 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="admissions" className="mt-5 space-y-3">
          {enquiries.isLoading ? (
            <Skeleton className="h-24 rounded-xl" />
          ) : !enquiries.data?.length ? (
            <Empty label="No admission enquiries yet" />
          ) : (
            enquiries.data.map((e) => (
              <article key={e.id} className="surface-card flex flex-col gap-4 p-5 md:flex-row md:items-center">
                <div className="flex-1">
                  <p className="font-semibold">
                    {e.student_name} <span className="font-normal text-muted-foreground">· {e.grade_applying}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {e.parent_name} · {e.phone} {e.email ? `· ${e.email}` : ""}
                  </p>
                  {e.message ? <p className="mt-2 text-sm">{e.message}</p> : null}
                  <p className="mt-2 text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString()}</p>
                </div>
                <Select value={e.status} onValueChange={(status) => update.mutate({ id: e.id, status })}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">
                        {s.replace("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </article>
            ))
          )}
        </TabsContent>

        <TabsContent value="messages" className="mt-5 space-y-3">
          {messages.isLoading ? (
            <Skeleton className="h-24 rounded-xl" />
          ) : !messages.data?.length ? (
            <Empty label="No contact messages yet" />
          ) : (
            messages.data.map((m) => (
              <article key={m.id} className="surface-card p-5">
                <p className="font-semibold">{m.subject || "(no subject)"}</p>
                <p className="text-sm text-muted-foreground">
                  {m.name} {m.email ? `· ${m.email}` : ""} {m.phone ? `· ${m.phone}` : ""}
                </p>
                <p className="mt-2 text-sm">{m.message}</p>
                <p className="mt-2 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</p>
              </article>
            ))
          )}
        </TabsContent>
      </Tabs>
    </PortalShell>
  );
}
