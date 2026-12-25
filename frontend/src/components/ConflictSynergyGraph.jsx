import React from 'react';
import { GitMerge, ShieldAlert } from 'lucide-react';
import { Badge, Card } from './ui/Primitives';
import { getSectionShort } from '../data/corridors';

export default function ConflictSynergyGraph({ tasks = [], conflicts = [], synergies = [], onSelectTask }) {
  const bySection = { A: [], B: [], C: [] };
  tasks.forEach((t) => {
    if (bySection[t.section_id]) {
      bySection[t.section_id].push(t);
    }
  });

  return (
    <Card className="p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold bs-text-primary">Constraint Graph (Bundling vs. 25kV Isolation)</h2>
          <p className="text-xs bs-text-muted">
            Live edges from <code className="font-mono">TaskGraphBuilder</code> across TPJ corridors
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="S&T">
            <GitMerge className="w-3 h-3" aria-hidden="true" />
            {synergies.length} Synergies
          </Badge>
          <Badge tone="TRD">
            <ShieldAlert className="w-3 h-3" aria-hidden="true" />
            {conflicts.length} Conflicts
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {['A', 'B', 'C'].map((sec) => {
          const secTasks = bySection[sec] || [];
          const secTaskIds = new Set(secTasks.map((t) => t.id));
          const secConflicts = conflicts.filter((c) => secTaskIds.has(c.task_id_1) && secTaskIds.has(c.task_id_2));
          const secSynergies = synergies.filter((s) => secTaskIds.has(s.task_id_1) && secTaskIds.has(s.task_id_2));

          return (
            <div
              key={sec}
              style={{ backgroundColor: 'var(--bs-surface-subtle)', borderColor: 'var(--bs-border-subtle)' }}
              className="rounded-xl border p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold bs-text-primary">
                  Sec {sec} · {getSectionShort(sec)}
                </span>
                <span className="text-[11px] font-mono bs-text-muted">{secTasks.length} nodes</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {secTasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTask && onSelectTask(t.id)}
                    className="cursor-pointer transition hover:scale-105"
                  >
                    <Badge tone={t.department} className="font-mono">
                      {t.id} · {t.duration_minutes}m
                    </Badge>
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 pt-1 border-t border-[var(--bs-border-subtle)] text-[11px]">
                {secSynergies.map((s, idx) => (
                  <div key={`s-${idx}`} className="flex items-center gap-1.5" style={{ color: 'var(--bs-accent-snt-ink)' }}>
                    <GitMerge className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="font-mono font-semibold">
                      {s.task_id_1} ↔ {s.task_id_2}
                    </span>
                    <span className="bs-text-muted truncate">Bundled</span>
                  </div>
                ))}
                {secConflicts.map((c, idx) => (
                  <div key={`c-${idx}`} className="flex items-center gap-1.5" style={{ color: 'var(--bs-accent-trd-ink)' }}>
                    <ShieldAlert className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="font-mono font-semibold">
                      {c.task_id_1} ✕ {c.task_id_2}
                    </span>
                    <span className="bs-text-muted truncate">25kV Isolated</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
