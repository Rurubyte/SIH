import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 text-center",
        className,
      )}
    >
      <Icon className="mb-4 h-12 w-12 text-neutral-300" aria-hidden />
      <h3 className="mb-1 text-base font-medium text-neutral-900">{title}</h3>
      <p className="mb-6 max-w-xs text-sm text-neutral-500">{description}</p>
      {actionLabel && onAction ? (
        <Button type="button" variant="default" size="md" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
