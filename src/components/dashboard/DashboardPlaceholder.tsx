import { BarChart3, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import UserAvatar from "@/components/shared/UserAvatar";

export interface DashStat { label: string; value: string }
export interface DashSection { title: string; description: string }

export default function DashboardPlaceholder({
  title,
  subtitle,
  roleLabel,
  stats,
  sections,
}: {
  title: string;
  subtitle: string;
  roleLabel: string;
  stats: DashStat[];
  sections: DashSection[];
}) {
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold">{title}</h1>
            <Badge>{roleLabel} dashboard</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border bg-card px-4 py-2.5">
          <UserAvatar name="KiiLagbe Member" className="size-10" />
          <div className="leading-tight">
            <p className="text-sm font-bold">Your profile</p>
            <p className="text-xs text-muted-foreground">Sign-in coming in a later phase</p>
          </div>
        </div>
      </div>

      <p className="mt-5 flex items-start gap-2 rounded-xl border border-dashed bg-card px-4 py-3 text-sm text-muted-foreground">
        <Clock3 className="mt-0.5 size-4 shrink-0 text-primary" />
        UI scaffold only — these are placeholders, not live data. Real features arrive in later phases.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{s.label}</p>
            <p className="mt-2 flex items-center gap-2 text-xl font-extrabold">
              <BarChart3 className="size-4 text-muted-foreground" /> {s.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {sections.map((s) => (
          <div key={s.title} className="rounded-2xl border bg-card p-6">
            <h2 className="font-bold">{s.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
            <span className="mt-4 inline-block rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
              Coming in a later phase
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
