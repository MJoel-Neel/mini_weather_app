import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n';

interface ScrollRowProps {
  children: ReactNode;
  /** Élément du conteneur défilant : `ul` pour une liste, `div` sinon. */
  as?: 'div' | 'ul';
  className?: string;
  label?: string;
}

const FADE = '2.5rem';

/**
 * Rangée à défilement horizontal sans barre visible : fondu aux bords qui débordent
 * et petite flèche discrète (cliquable) qui signale qu'il y a une suite.
 */
export function ScrollRow({ children, as: Tag = 'div', className = '', label }: ScrollRowProps) {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    Array.from(el.children).forEach((c) => observer.observe(c));
    return () => observer.disconnect();
  }, [update, children]);

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: 'smooth' });
  };

  const mask = `linear-gradient(to right, ${edges.left ? 'transparent' : '#000'} 0, #000 ${edges.left ? FADE : '0'}, #000 calc(100% - ${edges.right ? FADE : '0'}), ${edges.right ? 'transparent' : '#000'} 100%)`;
  const arrow =
    'absolute top-1/2 z-10 hidden size-7 -translate-y-1/2 place-items-center rounded-full bg-card/90 text-muted-foreground shadow-sm transition hover:text-primary sm:grid';

  return (
    <div className="relative">
      <Tag
        ref={ref as never}
        onScroll={update}
        aria-label={label}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
        className={`scrollbar-none flex overflow-x-auto overscroll-x-contain ${className}`}
      >
        {children}
      </Tag>
      {edges.left && (
        <button type="button" onClick={() => scrollBy(-1)} aria-label={t('scroll.left')} className={`${arrow} left-0.5`}>
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
      )}
      {edges.right && (
        <button type="button" onClick={() => scrollBy(1)} aria-label={t('scroll.right')} className={`${arrow} right-0.5`}>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
