import React, { useMemo, useState } from 'react';
import { GitMerge, ShieldAlert, Sparkles, Clock } from 'lucide-react';
import { formatMinutes, getSectionName, getSectionShort } from '../data/corridors';
import { Badge, getBarStyle } from './ui/Primitives';

const MIN_AXIS = 360; // 06:00
const MAX_AXIS = 720; // 12:00
const SPAN = MAX_AXIS - MIN_AXIS;

export default function CorridorTimeSpace2D({
  tasks = [],
  windows = [],
  schedule = [],
  baselineSchedule = [],
  conflicts = [],
  synergies = [],
  viewMode = 'optimized',
  showBaselineGhost = true,
  selectedTaskId = null,
  onSelectTask,
  fallbackReason = null,
}) {
  const [hoveredTaskId, setHoveredTaskId] = useState(null);
  const activeSchedule = viewMode === 'optimized' ? schedule : baselineSchedule;

  const taskMap = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      map[t.id] = t;
    });
    return map;
  }, [tasks]);

  const conflictTaskSet = useMemo(() => {
    const set = new Set();
    conflicts.forEach((c) => {
      set.add(c.task_id_1);
      set.add(c.task_id_2);
    });
    return set;
  }, [conflicts]);

  const ticks = [360, 420, 480, 540, 600, 660, 720];

  const hoveredTask = hoveredTaskId ? taskMap[hoveredTaskId] : null;
  const hoveredSched = hoveredTaskId ? activeSchedule.find((s) => s.task_id === hoveredTaskId) : null;

  return (
    <div className="space-y-3">
      {fallbackReason && (
        <div
          style={{
            backgroundColor: 'var(--bs-info-soft)',
            borderColor: 'var(--bs-info-border)',
            color: 'var(--bs-info-ink)',
          }}
          className="px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2"
        >
          <span>2D Time-Space Corridor Plan active ({fallbackReason}). All interactions remain live.</span>
        </div>
      )}

      {/* Time Header Scale */}
      <div className="overflow-x-auto pb-1" tabIndex={0} role="region" aria-label="2D Corridor Timeline">
        <div className="min-w-[680px] space-y-3">
          <div
            style={{ backgroundColor: 'var(--bs-surface-subtle)', borderColor: 'var(--bs-border-subtle)' }}
            className="grid grid-cols-7 px-3 py-2 rounded-lg border text-[11px] font-mono font-semibold bs-text-secondary"
          >
            {ticks.map((t, idx) => (
              <div key={t} className={idx === ticks.length - 1 ? 'text-right' : ''}>
                {formatMinutes(t)}
              </div>
            ))}
          </div>

          {/* 3 Track Corridors */}
          {['A', 'B', 'C'].map((sec) => {
            const secWindows = windows.filter((w) => w.section_id === sec);
            const secEntries = activeSchedule.filter((s) => taskMap[s.task_id]?.section_id === sec);
            const baseEntries = baselineSchedule.filter((s) => taskMap[s.task_id]?.section_id === sec);

            // Lane allocation so overlapping bundled/sequential bars never collide
            const bundleGroups = {};
            secEntries.forEach((e) => {
              if (e.bundle_group_id) {
                bundleGroups[e.bundle_group_id] = bundleGroups[e.bundle_group_id] || [];
                bundleGroups[e.bundle_group_id].push(e.task_id);
              }
            });

            const laneByTask = {};
            if (viewMode === 'optimized') {
              secEntries.forEach((e) => {
                if (e.bundle_group_id) {
                  laneByTask[e.task_id] = bundleGroups[e.bundle_group_id].indexOf(e.task_id);
                } else {
                  laneByTask[e.task_id] = 0;
                }
              });
            } else {
              const sorted = [...secEntries].sort((a, b) => a.start_minute - b.start_minute);
              const ends = [];
              sorted.forEach((e) => {
                let placed = false;
                for (let l = 0; l < ends.length; l++) {
                  if (ends[l] <= e.start_minute) {
                    laneByTask[e.task_id] = l;
                    ends[l] = e.end_minute;
                    placed = true;
                    break;
                  }
                }
                if (!placed) {
                  laneByTask[e.task_id] = ends.length;
                  ends.push(e.end_minute);
                }
              });
            }

            const maxLane = secEntries.reduce((m, e) => Math.max(m, laneByTask[e.task_id] ?? 0), 0);
            const trackHeight = Math.max(96, (maxLane + 1) * 32 + 22);

            return (
              <div
                key={sec}
                style={{ backgroundColor: 'var(--bs-surface-subtle)', borderColor: 'var(--bs-border-subtle)' }}
                className="rounded-xl border p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone="neutral" className="font-mono">
                      SEC {sec}
                    </Badge>
                    <span className="text-xs font-bold bs-text-primary">{getSectionName(sec)}</span>
                    <span className="text-[11px] font-mono bs-text-muted">
                      ({getSectionShort(sec)})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono bs-text-muted">
                    <span>
                      Window:{' '}
                      {secWindows[0]
                        ? `${formatMinutes(secWindows[0].start_time)}–${formatMinutes(secWindows[0].end_time)}`
                        : 'N/A'}
                    </span>
                    <span>•</span>
                    <span>{secEntries.length} blocks</span>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--bs-surface-track)',
                    borderColor: 'var(--bs-border-subtle)',
                    height: `${trackHeight}px`,
                  }}
                  className="relative rounded-lg border overflow-hidden"
                >
                  {/* Dual rail horizon lines */}
                  <div
                    style={{ borderColor: 'var(--bs-border-strong)' }}
                    className="absolute inset-x-0 top-1/3 border-t border-dashed opacity-25 pointer-events-none"
                  />
                  <div
                    style={{ borderColor: 'var(--bs-border-strong)' }}
                    className="absolute inset-x-0 top-2/3 border-t border-dashed opacity-25 pointer-events-none"
                  />

                  {/* Authorized timetable maintenance windows */}
                  {secWindows.map((win) => {
                    const leftPct = Math.max(0, ((win.start_time - MIN_AXIS) / SPAN) * 100);
                    const widthPct = Math.min(100 - leftPct, ((win.end_time - win.start_time) / SPAN) * 100);
                    return (
                      <div
                        key={win.id}
                        style={{
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                          backgroundColor: 'var(--bs-surface-window)',
                          borderColor: 'var(--bs-accent-eng-border)',
                        }}
                        className="absolute top-0 bottom-0 border-x pointer-events-none"
                      >
                        <span
                          style={{ color: 'var(--bs-accent-eng-ink)' }}
                          className="text-[10px] font-mono font-semibold pl-2 pt-0.5 block"
                        >
                          {win.id}
                        </span>
                      </div>
                    );
                  })}

                  {/* Baseline Ghost Footprint overlay */}
                  {showBaselineGhost &&
                    viewMode === 'optimized' &&
                    baseEntries.map((b) => {
                      const leftPct = ((b.start_minute - MIN_AXIS) / SPAN) * 100;
                      const widthPct = ((b.end_minute - b.start_minute) / SPAN) * 100;
                      return (
                        <div
                          key={`ghost-${b.task_id}`}
                          style={{
                            left: `${leftPct}%`,
                            width: `${Math.max(widthPct, 4)}%`,
                            borderColor: 'var(--bs-border-strong)',
                          }}
                          className="absolute bottom-1 h-2.5 rounded-xs border border-dashed opacity-45 pointer-events-none"
                          title={`Baseline ${b.task_id}: ${formatMinutes(b.start_minute)}–${formatMinutes(b.end_minute)}`}
                        />
                      );
                    })}

                  {/* Active Schedule Task Slabs */}
                  {secEntries.map((entry) => {
                    const task = taskMap[entry.task_id];
                    if (!task) return null;

                    const leftPct = ((entry.start_minute - MIN_AXIS) / SPAN) * 100;
                    const widthPct = ((entry.end_minute - entry.start_minute) / SPAN) * 100;
                    const lane = laneByTask[entry.task_id] ?? 0;
                    const isSingle = maxLane === 0 && !entry.bundle_group_id;
                    const topPx = isSingle ? 22 : 18 + lane * 30;
                    const heightPx = isSingle ? 48 : 25;

                    const isSelected = selectedTaskId === entry.task_id;
                    const hasConflict = conflictTaskSet.has(entry.task_id) && task.department === 'TRD';

                    return (
                      <button
                        key={entry.task_id}
                        type="button"
                        onClick={() => onSelectTask && onSelectTask(entry.task_id)}
                        onMouseEnter={() => setHoveredTaskId(entry.task_id)}
                        onMouseLeave={() => setHoveredTaskId(null)}
                        onFocus={() => setHoveredTaskId(entry.task_id)}
                        onBlur={() => setHoveredTaskId(null)}
                        style={{
                          ...getBarStyle(task.department),
                          left: `${leftPct}%`,
                          width: `${Math.max(widthPct, 5.5)}%`,
                          top: `${topPx}px`,
                          height: `${heightPx}px`,
                        }}
                        className={`absolute rounded-md px-2 flex items-center justify-between text-xs font-semibold border transition duration-150 cursor-pointer ${
                          isSelected ? 'ring-2 ring-offset-1 ring-[var(--bs-focus-ring)] z-20 brightness-110' : 'hover:brightness-110 z-10'
                        } ${hasConflict ? 'bs-conflict-pulse' : ''}`}
                      >
                        <span className="sr-only">
                          {`Task ${task.id}, ${task.department}, ${formatMinutes(entry.start_minute)} to ${formatMinutes(entry.end_minute)}, ${entry.end_minute - entry.start_minute}m${entry.bundle_group_id ? ', bundled' : ''}`}
                        </span>
                        <span className="flex items-center gap-1 truncate" aria-hidden="true">
                          <span className="font-mono text-[11px] font-bold">{task.id}</span>
                          {entry.bundle_group_id && <GitMerge className="w-3 h-3 shrink-0 opacity-90" aria-hidden="true" />}
                          {hasConflict && <ShieldAlert className="w-3 h-3 shrink-0 opacity-95" aria-hidden="true" />}
                        </span>
                        <span className="font-mono text-[10px] opacity-95 shrink-0" aria-hidden="true">
                          {entry.end_minute - entry.start_minute}m
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hover telemetry strip */}
      <div
        style={{ backgroundColor: 'var(--bs-surface-subtle)', borderColor: 'var(--bs-border-subtle)' }}
        className="rounded-lg border px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs min-h-[38px]"
      >
        {hoveredTask && hoveredSched ? (
          <>
            <div className="flex items-center gap-2 flex-wrap">
              <Sparkles className="w-3.5 h-3.5 text-[var(--bs-accent-eng)]" aria-hidden="true" />
              <span className="font-mono font-bold bs-text-primary">{hoveredTask.id}</span>
              <Badge tone={hoveredTask.department}>{hoveredTask.department}</Badge>
              <span className="bs-text-secondary">{hoveredTask.description || getSectionName(hoveredTask.section_id)}</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px] bs-text-muted">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" aria-hidden="true" />
                {formatMinutes(hoveredSched.start_minute)}–{formatMinutes(hoveredSched.end_minute)}
              </span>
              {hoveredSched.bundle_group_id && (
                <Badge tone="S&T">{hoveredSched.bundle_group_id}</Badge>
              )}
            </div>
          </>
        ) : (
          <span className="bs-text-muted text-[11px]">
            Hover or tab onto any track block for live telemetry; click or press Enter to inspect its CP-SAT constraint rationale.
          </span>
        )}
      </div>
    </div>
  );
}
