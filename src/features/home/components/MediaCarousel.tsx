import { Children, useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MediaCarouselProps {
  id?: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  emptyState?: ReactNode;
}

export default function MediaCarousel({ id, title, subtitle, children, emptyState }: MediaCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const childCount = Children.count(children);

  if (childCount === 0 && !emptyState) return null;

  const scroll = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({
      left: direction * track.clientWidth * 0.8,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section id={id} aria-label={title} className="space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            {title}
            {childCount > 0 && (
              <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-semibold text-muted">
                {childCount}
              </span>
            )}
          </h2>
          {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
        </div>

        {childCount > 1 && (
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label={`Scroll ${title} left`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/80 text-ink backdrop-blur transition hover:border-accent hover:text-accent-cyan"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label={`Scroll ${title} right`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/80 text-ink backdrop-blur transition hover:border-accent hover:text-accent-cyan"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      {childCount > 0 ? (
        <div
          ref={trackRef}
          tabIndex={0}
          aria-label={title}
          className="media-3d-scene flex snap-x gap-4 overflow-x-auto pb-2 pt-1"
        >
          {children}
        </div>
      ) : (
        emptyState
      )}
    </section>
  );
}
