import { cn } from "@/lib/utils";

interface DraftNoticeProps {
  label?: string;
  message: string;
  className?: string;
}

export function DraftNotice({
  label = "Editable Draft Content",
  message,
  className,
}: DraftNoticeProps) {
  return (
    <div
      role="note"
      className={cn(
        "border-l-2 border-[var(--color-electric-blue)] bg-[var(--surface-bg-subtle)] px-4 py-3 text-sm",
        className
      )}
    >
      <p className="type-eyebrow text-[var(--surface-fg-muted)]">{label}</p>
      <p className="mt-1 text-[var(--surface-fg)]">{message}</p>
    </div>
  );
}
