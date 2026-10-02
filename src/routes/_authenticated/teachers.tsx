import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, UserSquare2 } from "lucide-react";

import { PortalShell } from "@/components/portal/PortalShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { supabase } from "@/integrations/supabase/client";
import { teachersListQuery } from "@/lib/academics";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/teachers")({
  head: () => ({ meta: [{ title: "Teachers — Springfield School ERP" }] }),
  component: TeachersPage,
});

const schema = z.object({
  employee_no: z.string().min(1, "Required"),
  full_name: z.string().min(2, "Required"),
  designation: z.string().optional(),
  department: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
});
type Values = z.infer<typeof schema>;

const FIELDS = [
  ["employee_no", "Employee no."],
  ["full_name", "Full name"],
  ["designation", "Designation"],
  ["department", "Department"],
  ["phone", "Phone"],
  ["email", "Email"],
] as const;

function TeachersPage() {
  const qc = useQueryClient();
  const { hasPermission } = useAuth();
  const teachers = useQuery(teachersListQuery);
  const [open, setOpen] = useState(false);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { employee_no: "", full_name: "", designation: "", department: "", phone: "", email: "" },
  });

  const create = useMutation({
    mutationFn: async (v: Values) => {
      const { error } = await supabase.from("teachers").insert({
        employee_no: v.employee_no,
        full_name: v.full_name,
        designation: v.designation || null,
        department: v.department || null,
        phone: v.phone || null,
        email: v.email || null,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Teacher added");
      qc.invalidateQueries({ queryKey: ["teachers"] });
      form.reset();
      setOpen(false);
    },
    onError: (e: Error) => toast.error("Could not add teacher", { description: e.message }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("teachers").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Teacher removed");
      qc.invalidateQueries({ queryKey: ["teachers"] });
    },
  });

  return (
    <PortalShell title="Teachers" description="Teaching staff directory.">
      <div className="mb-5 flex justify-end">
        {hasPermission("teachers.create") ? (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="size-4" /> Add teacher
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New teacher</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit((v) => create.mutate(v))} className="grid gap-4 sm:grid-cols-2">
                  {FIELDS.map(([name, label]) => (
                    <FormField
                      key={name}
                      control={form.control}
                      name={name}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{label}</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                  <Button type="submit" className="sm:col-span-2" disabled={create.isPending}>
                    {create.isPending ? "Saving…" : "Save teacher"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        ) : null}
      </div>

      <div className="surface-card overflow-hidden">
        {teachers.isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : !teachers.data?.length ? (
          <div className="grid place-items-center gap-2 p-14 text-center">
            <UserSquare2 className="size-8 text-muted-foreground" />
            <p className="font-semibold">No teachers yet</p>
            <p className="text-sm text-muted-foreground">Add teaching staff to build the directory.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Emp. no.</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Designation</TableHead>
                <TableHead className="hidden md:table-cell">Department</TableHead>
                <TableHead className="hidden md:table-cell">Contact</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {teachers.data.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-mono text-xs">{t.employee_no}</TableCell>
                  <TableCell className="font-medium">{t.full_name}</TableCell>
                  <TableCell>{t.designation ?? "—"}</TableCell>
                  <TableCell className="hidden md:table-cell">{t.department ?? "—"}</TableCell>
                  <TableCell className="hidden md:table-cell text-xs">
                    {t.email}
                    <span className="block text-muted-foreground">{t.phone}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    {hasPermission("teachers.delete") ? (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label="Delete teacher">
                            <Trash2 className="size-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove {t.full_name}?</AlertDialogTitle>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => remove.mutate(t.id)}>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </PortalShell>
  );
}
