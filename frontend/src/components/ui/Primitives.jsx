import React, { useEffect, useState } from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export function Card({ children, className = '', accentTop, ...rest }) {
  const borderStyle = accentTop ? { borderTopWidth: '4px', borderTopColor: accentTop } : undefined;
  return (
    <div
      style={borderStyle}
      className={`bs-surface rounded-xl ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

const BADGE_STYLES = {
  Engineering: {
    backgroundColor: 'var(--bs-accent-eng-soft)',
    color: 'var(--bs-accent-eng-ink)',
    borderColor: 'var(--bs-accent-eng-border)',
  },
  'S&T': {
    backgroundColor: 'var(--bs-accent-snt-soft)',
    color: 'var(--bs-accent-snt-ink)',
    borderColor: 'var(--bs-accent-snt-border)',
  },
  TRD: {
    backgroundColor: 'var(--bs-accent-trd-soft)',
    color: 'var(--bs-accent-trd-ink)',
    borderColor: 'var(--bs-accent-trd-border)',
  },
  danger: {
    backgroundColor: 'var(--bs-danger-soft)',
    color: 'var(--bs-danger-ink)',
    borderColor: 'var(--bs-danger-border)',
  },
  info: {
    backgroundColor: 'var(--bs-info-soft)',
    color: 'var(--bs-info-ink)',
    borderColor: 'var(--bs-info-border)',
  },
  neutral: {
    backgroundColor: 'var(--bs-surface-subtle)',
    color: 'var(--bs-ink-secondary)',
    borderColor: 'var(--bs-border-subtle)',
  },
};

export function Badge({ tone = 'neutral', children, className = '' }) {
  const style = BADGE_STYLES[tone] || BADGE_STYLES.neutral;
  return (
    <span
      style={style}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${className}`}
    >
      {children}
    </span>
  );
}

export function getPriorityMeta(crit) {
  if (crit >= 5) return { label: 'P5 · Critical', tone: 'danger' };
  if (crit === 4) return { label: 'P4 · High', tone: 'TRD' };
  if (crit === 3) return { label: 'P3 · Medium', tone: 'Engineering' };
  if (crit === 2) return { label: 'P2 · Routine', tone: 'neutral' };
  return { label: 'P1 · Low', tone: 'neutral' };
}

export function getBarStyle(dept) {
  switch (dept) {
    case 'Engineering':
      return { backgroundColor: 'var(--bs-bar-eng)', borderColor: '#0284C7', color: '#FFFFFF' };
    case 'S&T':
      return { backgroundColor: 'var(--bs-bar-snt)', borderColor: '#22C55E', color: '#FFFFFF' };
    case 'TRD':
      return { backgroundColor: 'var(--bs-bar-trd)', borderColor: '#FB923C', color: '#FFFFFF' };
    default:
      return { backgroundColor: 'var(--bs-bar-default)', borderColor: '#475569', color: '#FFFFFF' };
  }
}

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  style: customStyle,
  ...props
}) {
  const sizeClass =
    size === 'sm' ? 'px-2.5 py-1.5 text-xs' : size === 'lg' ? 'px-4 py-2.5 text-sm' : 'px-3.5 py-2 text-xs';

  const variantStyle =
    variant === 'primary'
      ? { backgroundColor: 'var(--bs-accent-eng)', color: '#FFFFFF', borderColor: 'var(--bs-accent-eng)' }
      : variant === 'success'
      ? { backgroundColor: 'var(--bs-accent-snt)', color: '#FFFFFF', borderColor: 'var(--bs-accent-snt)' }
      : variant === 'warning'
      ? { backgroundColor: 'var(--bs-accent-trd)', color: '#FFFFFF', borderColor: 'var(--bs-accent-trd)' }
      : variant === 'danger'
      ? { backgroundColor: 'var(--bs-danger)', color: '#FFFFFF', borderColor: 'var(--bs-danger)' }
      : { backgroundColor: 'var(--bs-surface-subtle)', color: 'var(--bs-ink-primary)', borderColor: 'var(--bs-border-subtle)' };

  return (
    <button
      style={{ ...variantStyle, ...customStyle }}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold border transition duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed hover:brightness-110 ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function AnimatedNumber({ value, suffix = '', duration = 280 }) {
  const numericTarget = typeof value === 'number' ? value : parseFloat(value);
  const [display, setDisplay] = useState(Number.isFinite(numericTarget) ? numericTarget : value);

  useEffect(() => {
    if (!Number.isFinite(numericTarget)) {
      setDisplay(value);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplay(numericTarget);
      return;
    }

    let raf = 0;
    const startVal = 0;
    const startTime = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (numericTarget - startVal) * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [numericTarget, duration, value]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

export function SkeletonBlock({ className = 'h-24 w-full' }) {
  return <div className={`bs-skeleton rounded-lg ${className}`} aria-hidden="true" />;
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="bs-surface-subtle rounded-xl p-8 text-center flex flex-col items-center gap-2.5">
      <div className="p-3 rounded-full bs-surface">
        <Inbox className="w-5 h-5 bs-text-muted" aria-hidden="true" />
      </div>
      <h4 className="text-sm font-bold bs-text-primary">{title}</h4>
      <p className="text-xs bs-text-muted max-w-md">{description}</p>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = 'Unable to render view', message, onRetry }) {
  return (
    <div
      role="alert"
      style={{
        backgroundColor: 'var(--bs-danger-soft)',
        borderColor: 'var(--bs-danger-border)',
        color: 'var(--bs-danger-ink)',
      }}
      className="rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="text-xs font-bold">{title}</p>
          <p className="text-xs opacity-90 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </Button>
      )}
    </div>
  );
}
