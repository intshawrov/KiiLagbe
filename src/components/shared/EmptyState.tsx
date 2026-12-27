import { SearchX } from "lucide-react";
import type { ReactNode } from "react";

export default function EmptyState({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border bg-card p-10 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
        <SearchX className="size-6" />
      </span>
      <p className="mt-4 font-bold">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{message}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
