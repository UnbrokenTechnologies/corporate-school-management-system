import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import {
  Bell,
  CalendarCheck2,
  ChevronDown,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptIndianRupee,
  Search,
  Users,
  UserSquare2,
  Globe,
  Inbox,
  Wallet,
  Settings,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; permission?: string };
type NavGroup = { group: string; items: NavItem[] };

const NAV: NavGroup[] = [
  {
    group: "Overview",
    items: [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    group: "People",
    items: [
      { to: "/students", label: "Students", icon: Users, permission: "students.view" },
      { to: "/teachers", label: "Teachers", icon: UserSquare2, permission: "teachers.view" },
    ],
  },
  {
    group: "Front Office",
    items: [
      { to: "/enquiries", label: "Enquiries & Messages", icon: Inbox, permission: "enquiries.view" },
    ],
  },
  {
    group: "Academics",
    items: [
      { to: "/attendance", label: "Attendance", icon: CalendarCheck2, permission: "attendance.view" },
      { to: "/exams", label: "Exams & Marks", icon: ClipboardList, permission: "exams.view" },
    ],
  },
  {
    group: "Fees & Finance",
    items: [
      { to: "/fees", label: "Fees", icon: Wallet, permission: "fees.view" },
      { to: "/expenses", label: "Expenses", icon: ReceiptIndianRupee, permission: "expenses.view" },
    ],
  },
  {
    group: "Website",
    items: [{ to: "/website", label: "Website Content", icon: Globe, permission: "website.manage" }],
  },
];

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { hasPermission, permissions } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="flex flex-col gap-6 p-4">
      <Link to="/dashboard" className="flex items-center gap-3 px-2 py-2" onClick={onNavigate}>
        <span className="grid size-10 place-items-center rounded-xl bg-sidebar-accent">
          <GraduationCap className="size-5 text-gold" />
        </span>
        <span className="text-sm leading-tight font-semibold text-sidebar-foreground">
          Springfield
          <span className="block text-xs font-normal opacity-60">School ERP</span>
        </span>
      </Link>

      {NAV.map((group) => {
        const items = group.items.filter(
          (i) => !i.permission || permissions.length === 0 || hasPermission(i.permission),
        );
        if (!items.length) return null;
        return (
          <div key={group.group}>
            <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.16em] text-sidebar-foreground/45 uppercase">
              {group.group}
            </p>
            <ul className="space-y-1">
              {items.map((item) => {
                const active = pathname === item.to;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={onNavigate}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                        active
                          ? "bg-sidebar-primary text-sidebar-primary-foreground"
                          : "text-sidebar-foreground/85 hover:bg-sidebar-accent"
                      }`}
                    >
                      <item.icon className="size-4" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function PortalShell({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const { profile, roles, user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const name = profile?.full_name || user?.email || "User";
  const initials = name.slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-screen overflow-y-auto bg-sidebar lg:block">
        <SidebarNav />
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 lg:px-8">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-sidebar p-0">
                <SidebarNav onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>

            <div className="relative hidden max-w-sm flex-1 md:block">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search students, staff, notices…" className="pl-9" />
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Button variant="ghost" size="icon" aria-label="Notifications">
                <Bell className="size-5" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2 px-2">
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-navy text-xs text-navy-foreground">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden text-left text-xs leading-tight sm:block">
                      <span className="block font-semibold">{name}</span>
                      <span className="block text-muted-foreground">
                        {roles[0]?.name ?? "No role assigned"}
                      </span>
                    </span>
                    <ChevronDown className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/">
                      <Globe className="size-4" /> School website
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled>
                    <Settings className="size-4" /> Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={signOut}>
                    <LogOut className="size-4" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-8 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <div className="mb-8">
              <h1 className="font-display text-2xl font-semibold md:text-3xl">{title}</h1>
              {description ? (
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
              ) : null}
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
