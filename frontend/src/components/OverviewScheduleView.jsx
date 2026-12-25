import React, { Suspense, lazy, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Box,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  GitMerge,
  Layers,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { HORIZON_DAYS, formatMinutes, getSectionName, getSectionShort } from '../data/corridors';
import { Badge, Button, Card, SkeletonBlock } from './ui/Primitives';
import ErrorBoundary from './ErrorBoundary';
import CorridorTimeSpace2D from './CorridorTimeSpace2D';
import SavingsChartSVG from './SavingsChartSVG';

const CorridorTimeSpace3D = lazy(() => import('./CorridorTimeSpace3D'));

export default function OverviewScheduleView({
  data,
  weeklyData,
  selectedDayIndex,
  setSelectedDayIndex,
  scheduleViewMode,
  setScheduleViewMode,
  expandedTaskId,
  setExpandedTaskId,
  theme,
  onQuickAction,
}) {
  const [renderMode, setRenderMode] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return '2d';
    }
    return '3d';
  });
  const [fallbackReason, setFallbackReason] = useState(null);
  const [showBaselineGhost, setShowBaselineGhost] = useState(true);

  const selectedTask = expandedTaskId ? data.tasks.find((t) => t.id === expandedTaskId) : null;
  const selectedSched = expandedTaskId
    ? (scheduleViewMode === 'optimized' ? data.schedule : data.baseline_schedule).find((s) => s.task_id === expandedTaskId)
    : null;
  const selectedExp = expandedTaskId
    ? (data.explanations || []).find((e) => e.schedule_entry_id === expandedTaskId)
    : null;

  const handleAutoFallback = (reason) => {
    setFallbackReason(reason);
    setRenderMode('2d');
  };

  const render2D = (
    <CorridorTimeSpace2D
      tasks={data.tasks}
      windows={data.windows}
      schedule={data.schedule}
      baselineSchedule={data.baseline_schedule}
      conflicts={data.conflicts}
      synergies={data.synergies}
      viewMode={scheduleViewMode}
      showBaselineGhost={showBaselineGhost}
      selectedTaskId={expandedTaskId}
      onSelectTask={(id) => setExpandedTaskId(expandedTaskId === id ? null : id)}
      fallbackReason={fallbackReason}
    />
  );

  return (
    <div className="space-y-5 bs-animate-enter">
      {/* ── Signature 3D/2D Corridor Time-Space Matrix ── */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[var(--bs-border-subtle)]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold bs-text-primary">
                {scheduleViewMode === 'optimized' ? 'Joint Optimized Corridor Plan' : 'Sequential Baseline Plan'}
              </h2>
              <Badge tone={scheduleViewMode === 'optimized' ? 'Engineering' : 'neutral'} className="font-mono">
                {scheduleViewMode === 'optimized' ? 'CP-SAT Multi-Corridor' : 'Unbundled Greedy'}
              </Badge>
            </div>
            <p className="text-xs bs-text-muted mt-0.5">
              3 corridors (TPJ–SRGM, TPJ–GOC, TPJ–KRR) mapped across 06:00–12:00 with stacked bundles &amp; 25kV isolation walls
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Schedule mode switch */}
            <div
              style={{ backgroundColor: 'var(--bs-surface-subtle)', borderColor: 'var(--bs-border-subtle)' }}
              className="inline-flex p-1 rounded-lg border gap-1"
              role="group"
              aria-label="Schedule optimization mode"
            >
              <Button
                variant={scheduleViewMode === 'optimized' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setScheduleViewMode('optimized')}
              >
                CP-SAT Optimized
              </Button>
              <Button
                variant={scheduleViewMode === 'baseline' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setScheduleViewMode('baseline')}
              >
                Naive Baseline
              </Button>
            </div>

            {/* Baseline Ghost toggle */}
            {scheduleViewMode === 'optimized' && (
              <Button
                variant={showBaselineGhost ? 'warning' : 'secondary'}
                size="sm"
                onClick={() => setShowBaselineGhost((v) => !v)}
                aria-pressed={showBaselineGhost}
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                Baseline Ghost: {showBaselineGhost ? 'ON' : 'OFF'}
              </Button>
            )}

            {/* 3D / 2D view switch */}
            <div
              style={{ backgroundColor: 'var(--bs-surface-subtle)', borderColor: 'var(--bs-border-subtle)' }}
              className="inline-flex p-1 rounded-lg border gap-1"
              role="group"
              aria-label="Visualization mode"
            >
              <Button
                variant={renderMode === '3d' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => {
                  setFallbackReason(null);
                  setRenderMode('3d');
                }}
              >
                <Box className="w-3.5 h-3.5" aria-hidden="true" />
                3D Matrix
              </Button>
              <Button
                variant={renderMode === '2d' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setRenderMode('2d')}
              >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                2D Plan
              </Button>
            </div>
          </div>
        </div>

        {/* Department Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <Badge tone="Engineering">Civil Engineering</Badge>
          <Badge tone="S&T">Signal &amp; Telecom (S&amp;T)</Badge>
          <Badge tone="TRD">Traction Distribution (25kV TRD)</Badge>
          <span className="text-[11px] bs-text-muted ml-auto">
            {data.metrics.total_blocks_used} closures vs {data.baseline_metrics.total_blocks_used} baseline ·{' '}
            <strong className="bs-text-primary">{data.metrics.bundled_task_pairs} bundled pairs</strong>
          </span>
        </div>

        {/* 3D Canvas with Suspense + ErrorBoundary + Auto 2D Fallback */}
        {renderMode === '3d' ? (
          <ErrorBoundary fallback={render2D}>
            <Suspense fallback={<SkeletonBlock className="h-[380px] w-full" />}>
              <CorridorTimeSpace3D
                tasks={data.tasks}
                windows={data.windows}
                schedule={data.schedule}
                baselineSchedule={data.baseline_schedule}
                conflicts={data.conflicts}
                synergies={data.synergies}
                viewMode={scheduleViewMode}
                showBaselineGhost={showBaselineGhost}
                selectedTaskId={expandedTaskId}
                onSelectTask={(id) => setExpandedTaskId(expandedTaskId === id ? null : id)}
                onAutoFallback={handleAutoFallback}
                theme={theme}
              />
            </Suspense>
          </ErrorBoundary>
        ) : (
          render2D
        )}

        {/* Click-to-Focus CP-SAT Explanation Drawer */}
        {selectedTask && (
          <div
            style={{
              backgroundColor: 'var(--bs-surface-subtle)',
              borderColor: 'var(--bs-accent-eng-border)',
            }}
            className="rounded-xl border p-4 space-y-3 bs-animate-modal"
            role="region"
            aria-label={`Decision explanation for task ${selectedTask.id}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-sm bs-text-primary">Task {selectedTask.id}</span>
                <Badge tone={selectedTask.department}>{selectedTask.department}</Badge>
                <Badge tone="neutral">{getSectionName(selectedTask.section_id)}</Badge>
                <Badge tone="TRD">Criticality {selectedTask.criticality}/5</Badge>
                {selectedTask.ml_priority_score && (
                  <Badge tone="info" className="font-mono">
                    ML Priority {selectedTask.ml_priority_score.toFixed(1)}
                  </Badge>
                )}
              </div>
              <button
                type="button"
                onClick={() => setExpandedTaskId(null)}
                aria-label="Close task rationale"
                className="p-1.5 rounded-lg bs-surface hover:brightness-95 cursor-pointer"
              >
                <X className="w-4 h-4 bs-text-secondary" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="md:col-span-2 bs-surface rounded-lg p-3 space-y-1.5">
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--bs-accent-eng)] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="bs-text-primary leading-relaxed font-medium">
                    {(selectedExp?.reason_text || 'Scheduled deterministically under CP-SAT constraints.').replace(/DepartmentEnum\./g, '')}
                  </p>
                </div>
                {selectedTask.description && (
                  <p className="text-[11px] bs-text-muted pl-6">Work scope: {selectedTask.description}</p>
                )}
              </div>

              <div className="bs-surface rounded-lg p-3 space-y-1 text-xs">
                <div className="font-semibold bs-text-muted text-[11px]">Assigned Slot</div>
                {selectedSched ? (
                  <>
                    <div className="font-mono font-bold bs-text-primary">
                      {selectedSched.assigned_window_id} · {formatMinutes(selectedSched.start_minute)}–{formatMinutes(selectedSched.end_minute)}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedExp?.synergy_captured && (
                        <Badge tone="S&T" className="font-mono">
                          <GitMerge className="w-3 h-3" aria-hidden="true" />
                          Bundled: {selectedExp.synergy_captured.join(', ')}
                        </Badge>
                      )}
                      {selectedExp?.conflict_avoided && (
                        <Badge tone="TRD" className="font-mono">
                          <ShieldAlert className="w-3 h-3" aria-hidden="true" />
                          Isolated: {selectedExp.conflict_avoided}
                        </Badge>
                      )}
                    </div>
                  </>
                ) : (
                  <span className="bs-text-muted">In Solver Queue</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button variant="success" size="sm" onClick={() => onQuickAction(selectedTask, 'approved')}>
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Quick Approve
              </Button>
              <Button variant="primary" size="sm" onClick={() => onQuickAction(selectedTask, 'modified')}>
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Modify Schedule
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* ── Visual Comparison + 7-Day Operational Horizon ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5">
          <SavingsChartSVG data={data} />
        </div>

        <Card className="lg:col-span-7 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold bs-text-primary flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[var(--bs-accent-eng)]" aria-hidden="true" />
                7-Day Rolling Planning Horizon
              </h3>
              <p className="text-xs bs-text-muted">21 timetable windows across TPJ division corridors</p>
            </div>
            {weeklyData?.deferrals?.length > 0 && (
              <Badge tone="TRD">
                <Clock className="w-3 h-3" aria-hidden="true" />
                {weeklyData.deferrals.length} Capacity Deferral
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select planning horizon day">
            {HORIZON_DAYS.map((d) => (
              <Button
                key={d.idx}
                variant={selectedDayIndex === d.idx ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setSelectedDayIndex(d.idx)}
              >
                {d.label} ({d.date})
              </Button>
            ))}
            <Button
              variant={selectedDayIndex === 'all' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setSelectedDayIndex('all')}
            >
              Week Overview (All 7 Days)
            </Button>
          </div>

          {selectedDayIndex === 1 && (
            <div
              style={{
                backgroundColor: 'var(--bs-accent-trd-soft)',
                borderColor: 'var(--bs-accent-trd-border)',
                color: 'var(--bs-accent-trd-ink)',
              }}
              className="p-3 rounded-lg border text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Multi-Day Deferral Scheduled:</strong> Task <strong>T0</strong> (TRD 120m OHE Isolator Replacement, due 01 Sep) moved from Day 1 to Day 2 (06:00–08:00) for Section A power isolation safety.
              </span>
            </div>
          )}

          {selectedDayIndex === 'all' ? (
            <div className="overflow-x-auto border border-[var(--bs-border-subtle)] rounded-lg" tabIndex={0} role="region" aria-label="7-day rolling horizon table">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr style={{ backgroundColor: 'var(--bs-surface-subtle)' }} className="border-b border-[var(--bs-border-subtle)] bs-text-primary">
                    <th className="py-2 px-2.5">Day</th>
                    <th className="py-2 px-2.5">Sec A ({getSectionShort('A')})</th>
                    <th className="py-2 px-2.5">Sec B ({getSectionShort('B')})</th>
                    <th className="py-2 px-2.5">Sec C ({getSectionShort('C')})</th>
                    <th className="py-2 px-2.5">Outcome</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--bs-border-subtle)]">
                  {HORIZON_DAYS.map((row) => (
                    <tr key={row.idx}>
                      <td className="py-2 px-2.5 font-mono font-bold bs-text-primary whitespace-nowrap">
                        {row.label} · {row.date}
                      </td>
                      <td className="py-2 px-2.5 font-mono text-[11px] bs-text-secondary">{row.secA}</td>
                      <td className="py-2 px-2.5 font-mono text-[11px] bs-text-secondary">{row.secB}</td>
                      <td className="py-2 px-2.5 font-mono text-[11px] bs-text-secondary">{row.secC}</td>
                      <td className="py-2 px-2.5 font-semibold" style={{ color: 'var(--bs-accent-snt-ink)' }}>
                        {row.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div
              style={{ backgroundColor: 'var(--bs-surface-subtle)', borderColor: 'var(--bs-border-subtle)' }}
              className="rounded-xl border p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs"
            >
              {(() => {
                const day = HORIZON_DAYS[selectedDayIndex] || HORIZON_DAYS[0];
                return [
                  { code: 'A', summary: day.secA },
                  { code: 'B', summary: day.secB },
                  { code: 'C', summary: day.secC },
                ].map((c) => (
                  <div key={c.code} className="bs-surface rounded-lg p-3 space-y-1">
                    <div className="font-mono font-bold bs-text-primary">
                      Sec {c.code} · {getSectionShort(c.code)}
                    </div>
                    <div className="text-[11px] bs-text-secondary">{c.summary}</div>
                  </div>
                ));
              })()}
            </div>
          )}

          {weeklyData?.deferrals?.length > 0 && selectedDayIndex === 'all' && (
            <div className="space-y-1.5 text-xs">
              {weeklyData.deferrals.map((def, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: 'var(--bs-accent-trd-soft)',
                    borderColor: 'var(--bs-accent-trd-border)',
                    color: 'var(--bs-accent-trd-ink)',
                  }}
                  className="p-2.5 rounded-lg border flex flex-wrap items-center justify-between gap-2"
                >
                  <span>
                    <strong className="font-mono">{def.task_id}</strong> ({def.department}) · Due {def.due_date} →{' '}
                    <strong>{def.scheduled_date}</strong> ({def.scheduled_window})
                  </span>
                  <span className="text-[11px]">{def.reason}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
