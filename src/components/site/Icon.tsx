import {
  Award,
  Baby,
  BookOpen,
  Bus,
  FlaskConical,
  GraduationCap,
  Library,
  Monitor,
  Music,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  award: Award,
  baby: Baby,
  "book-open": BookOpen,
  bus: Bus,
  "flask-conical": FlaskConical,
  "graduation-cap": GraduationCap,
  library: Library,
  monitor: Monitor,
  music: Music,
  "trending-up": TrendingUp,
  trophy: Trophy,
  users: Users,
};

export function Icon({ name, className }: { name?: string | null; className?: string }) {
  const Cmp = (name && MAP[name]) || Sparkles;
  return <Cmp className={className} />;
}
