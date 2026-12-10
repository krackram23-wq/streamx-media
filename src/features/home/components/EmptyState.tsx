import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  primaryCta?: { label: string; onClick: () => void };
  secondaryCta?: { label: string; onClick: () => void };
}

export default function EmptyState({ title, description, icon: Icon, primaryCta, secondaryCta }: EmptyStateProps) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card/50 px-6 py-10 text-center backdrop-blur">
      {Icon && (
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-canvas/70 text-accent-cyan">
          <Icon size={24} />
        </div>
      )}
      <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      {(primaryCta || secondaryCta) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {primaryCta && (
            <button
              type="button"
              onClick={primaryCta.onClick}
              className="rounded-full bg-gradient-to-r from-accent to-accent-violet px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition hover:brightness-110"
            >
              {primaryCta.label}
            </button>
          )}
          {secondaryCta && (
            <button
              type="button"
              onClick={secondaryCta.onClick}
              className="rounded-full border border-border bg-canvas/60 px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-accent"
            >
              {secondaryCta.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
