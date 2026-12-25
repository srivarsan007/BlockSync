import React from 'react';
import { formatMinutes, getSectionShort } from '../data/corridors';
import { Card } from './ui/Primitives';

export default function SavingsChartSVG({ data }) {
  const sections = ['A', 'B', 'C'];
  const baseSched = data.baseline_schedule || [];
  const optSched = data.schedule || [];
  const taskMap = Object.fromEntries((data.tasks || []).map((t) => [t.id, t]));

  const computeMergedSpan = (entries) => {
    if (!entries.length) return 0;
    const intervals = entries
      .map((e) => [e.start_minute, e.end_minute])
      .sort((a, b) => a[0] - b[0]);
    let merged = 0;
    let [curStart, curEnd] = intervals[0];
    for (let i = 1; i < intervals.length; i++) {
      const [s, e] = intervals[i];
      if (s <= curEnd) {
        curEnd = Math.max(curEnd, e);
      } else {
        merged += curEnd - curStart;
        curStart = s;
        curEnd = e;
      }
    }
    merged += curEnd - curStart;
    return merged;
  };

  const rows = sections.map((sec) => {
    const baseEntries = baseSched.filter((s) => taskMap[s.task_id]?.section_id === sec);
    const optEntries = optSched.filter((s) => taskMap[s.task_id]?.section_id === sec);
    const baseMins = baseEntries.reduce((sum, e) => sum + (e.end_minute - e.start_minute), 0);
    const optMins = computeMergedSpan(optEntries);
    return {
      sec,
      label: getSectionShort(sec),
      baseMins,
      optMins,
      savedMins: Math.max(0, baseMins - optMins),
    };
  });

  const maxMins = Math.max(160, ...rows.map((r) => Math.max(r.baseMins, r.optMins)));
  const totalBase = data.baseline_metrics?.total_downtime_minutes || 345;
  const totalOpt = data.metrics?.total_downtime_minutes || 225;
  const totalSaved = Math.max(0, totalBase - totalOpt);

  return (
    <Card className="p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold bs-text-primary">Corridor Downtime Reclaimed (Minutes)</h3>
          <p className="text-xs bs-text-muted">
            Naive sequential blocks ({totalBase}m) vs. CP-SAT bundled corridors ({totalOpt}m)
          </p>
        </div>
        <div
          style={{
            backgroundColor: 'var(--bs-accent-snt-soft)',
            color: 'var(--bs-accent-snt-ink)',
            borderColor: 'var(--bs-accent-snt-border)',
          }}
          className="px-2.5 py-1 rounded-lg border text-xs font-mono font-bold"
        >
          +{totalSaved}m Returned to Traffic
        </div>
      </div>

      <div className="space-y-3 pt-1" role="img" aria-label={`Downtime chart showing ${totalSaved} minutes saved across corridors A, B, and C`}>
        {rows.map((r) => {
          const basePct = (r.baseMins / maxMins) * 100;
          const optPct = (r.optMins / maxMins) * 100;
          return (
            <div key={r.sec} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold bs-text-primary">
                  Sec {r.sec} · {r.label}
                </span>
                <span className="font-mono text-[11px] bs-text-secondary">
                  {r.optMins}m vs {r.baseMins}m base ({r.savedMins}m saved)
                </span>
              </div>
              <div className="space-y-1">
                <div
                  style={{ backgroundColor: 'var(--bs-surface-subtle)' }}
                  className="h-3 rounded-full overflow-hidden"
                >
                  <div
                    style={{
                      width: `${basePct}%`,
                      backgroundColor: 'var(--bs-border-strong)',
                    }}
                    className="h-full rounded-full transition-all duration-300"
                    title={`Baseline: ${r.baseMins} minutes`}
                  />
                </div>
                <div
                  style={{ backgroundColor: 'var(--bs-surface-subtle)' }}
                  className="h-3 rounded-full overflow-hidden"
                >
                  <div
                    style={{
                      width: `${optPct}%`,
                      backgroundColor: 'var(--bs-accent-snt)',
                    }}
                    className="h-full rounded-full transition-all duration-300"
                    title={`CP-SAT Optimized: ${r.optMins} minutes`}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] bs-text-muted border-t border-[var(--bs-border-subtle)]">
        <span className="flex items-center gap-1.5">
          <span style={{ backgroundColor: 'var(--bs-border-strong)' }} className="w-3 h-2 rounded-xs inline-block" />
          Baseline (Sequential)
        </span>
        <span className="flex items-center gap-1.5">
          <span style={{ backgroundColor: 'var(--bs-accent-snt)' }} className="w-3 h-2 rounded-xs inline-block" />
          CP-SAT Bundled
        </span>
        <span className="ml-auto font-mono">
          Shift Window: {formatMinutes(360)}–{formatMinutes(720)}
        </span>
      </div>
    </Card>
  );
}
