import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { formatMinutes, getSectionName, getSectionShort } from '../data/corridors';
import { Badge, Button, Card, EmptyState } from './ui/Primitives';

const START_MINUTE_SLOTS = [
  360, 375, 390, 405, 420, 435, 450, 465, 480, 495, 510, 525, 540, 555, 570, 585, 600, 630, 660, 690, 720,
];

export default function ApprovalsView({
  data,
  decisions,
  decisionForm,
  setDecisionForm,
  onTaskChange,
  onSubmitDecision,
  isSubmittingDecision,
  decisionMessage,
  isBackendConnected,
  isOfflineSession,
}) {
  const selectedTask = (data.tasks || []).find((t) => t.id === decisionForm.taskId);
  const taskDuration = selectedTask?.duration_minutes || 45;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 bs-animate-enter">
      {/* Decision Authorization Form */}
      <Card className="lg:col-span-5 p-5 space-y-4">
        <div className="pb-2.5 border-b border-[var(--bs-border-subtle)] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold bs-text-primary flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[var(--bs-accent-snt)]" aria-hidden="true" />
              Coordinator Authorization
            </h2>
            <p className="text-xs bs-text-muted mt-0.5">Human sign-off required before any possession begins</p>
          </div>
        </div>

        {(isOfflineSession || !isBackendConnected) && (
          <div
            style={{
              backgroundColor: 'var(--bs-accent-trd-soft)',
              borderColor: 'var(--bs-accent-trd-border)',
              color: 'var(--bs-accent-trd-ink)',
            }}
            className="p-3 rounded-lg border text-xs flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Offline demo session: Decisions are recorded locally only and not persisted to the backend.</span>
          </div>
        )}

        {decisionMessage && (
          <div
            role="status"
            style={
              decisionMessage.type === 'warning'
                ? {
                    backgroundColor: 'var(--bs-accent-trd-soft)',
                    borderColor: 'var(--bs-accent-trd-border)',
                    color: 'var(--bs-accent-trd-ink)',
                  }
                : {
                    backgroundColor: 'var(--bs-accent-snt-soft)',
                    borderColor: 'var(--bs-accent-snt-border)',
                    color: 'var(--bs-accent-snt-ink)',
                  }
            }
            className="p-3 border-l-4 rounded-lg text-xs flex items-center gap-2"
          >
            {decisionMessage.type === 'warning' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{decisionMessage.text}</span>
          </div>
        )}

        <form onSubmit={onSubmitDecision} className="space-y-4">
          <div>
            <label htmlFor="decision-task" className="block text-xs font-semibold bs-text-primary mb-1">
              Target Maintenance Task
            </label>
            <select
              id="decision-task"
              value={decisionForm.taskId}
              onChange={(e) => onTaskChange(e.target.value)}
              style={{
                backgroundColor: 'var(--bs-surface-subtle)',
                borderColor: 'var(--bs-border-subtle)',
                color: 'var(--bs-ink-primary)',
              }}
              className="w-full border rounded-lg px-3 py-2 text-xs"
            >
              {(data.tasks || []).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} — {t.department} ({getSectionName(t.section_id)}, {t.duration_minutes}m)
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold bs-text-primary mb-1">Authorization Decision</span>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Authorization Decision">
              {[
                { id: 'approved', label: 'Approved', variant: 'success' },
                { id: 'modified', label: 'Modified', variant: 'primary' },
                { id: 'rejected', label: 'Rejected', variant: 'danger' },
              ].map((act) => (
                <Button
                  key={act.id}
                  type="button"
                  variant={decisionForm.action === act.id ? act.variant : 'secondary'}
                  size="md"
                  onClick={() => setDecisionForm((prev) => ({ ...prev, action: act.id }))}
                >
                  {act.label}
                </Button>
              ))}
            </div>
          </div>

          {decisionForm.action === 'modified' && (
            <div
              style={{
                backgroundColor: 'var(--bs-accent-eng-soft)',
                borderColor: 'var(--bs-accent-eng-border)',
              }}
              className="p-3.5 rounded-xl border space-y-3 bs-animate-modal"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--bs-accent-eng-ink)' }}>
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Adjust Assigned Window &amp; Start Time</span>
              </div>

              <div>
                <label htmlFor="target-window" className="block text-[11px] font-semibold bs-text-primary mb-1">
                  Target Maintenance Window
                </label>
                <select
                  id="target-window"
                  value={decisionForm.targetWindow}
                  onChange={(e) => {
                    const newWin = (data.windows || []).find((w) => w.id === e.target.value);
                    const newStart = newWin ? newWin.start_time : decisionForm.startMinute;
                    setDecisionForm((prev) => ({
                      ...prev,
                      targetWindow: e.target.value,
                      startMinute: newStart,
                      endMinute: newStart + taskDuration,
                    }));
                  }}
                  style={{
                    backgroundColor: 'var(--bs-surface)',
                    borderColor: 'var(--bs-border-subtle)',
                    color: 'var(--bs-ink-primary)',
                  }}
                  className="w-full border rounded-lg px-2.5 py-1.5 text-xs"
                >
                  {(data.windows || []).map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.id} ({getSectionShort(w.section_id)} · {formatMinutes(w.start_time)}–{formatMinutes(w.end_time)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="start-slot" className="block text-[11px] font-semibold bs-text-primary mb-1">
                    Start Time Slot
                  </label>
                  <select
                    id="start-slot"
                    value={decisionForm.startMinute}
                    onChange={(e) => {
                      const newStart = parseInt(e.target.value, 10);
                      setDecisionForm((prev) => ({
                        ...prev,
                        startMinute: newStart,
                        endMinute: newStart + taskDuration,
                      }));
                    }}
                    style={{
                      backgroundColor: 'var(--bs-surface)',
                      borderColor: 'var(--bs-border-subtle)',
                      color: 'var(--bs-ink-primary)',
                    }}
                    className="w-full border rounded-lg px-2.5 py-1.5 text-xs font-mono"
                  >
                    {START_MINUTE_SLOTS.map((m) => (
                      <option key={m} value={m}>
                        {formatMinutes(m)} ({m}m)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold bs-text-primary mb-1">Calculated End</span>
                  <div
                    style={{ backgroundColor: 'var(--bs-surface)', borderColor: 'var(--bs-border-subtle)' }}
                    className="border rounded-lg px-2.5 py-1.5 text-xs font-mono bs-text-primary"
                  >
                    {formatMinutes(decisionForm.startMinute + taskDuration)} ({taskDuration}m)
                  </div>
                </div>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="decision-note" className="block text-xs font-semibold bs-text-primary mb-1">
              Coordinator Note (Optional)
            </label>
            <textarea
              id="decision-note"
              rows={3}
              value={decisionForm.note}
              onChange={(e) => setDecisionForm((prev) => ({ ...prev, note: e.target.value }))}
              placeholder="e.g. Sanctioned subject to 25kV OHE isolation clearance."
              style={{
                backgroundColor: 'var(--bs-surface-subtle)',
                borderColor: 'var(--bs-border-subtle)',
                color: 'var(--bs-ink-primary)',
              }}
              className="w-full border rounded-lg px-3 py-2 text-xs"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" disabled={isSubmittingDecision} className="w-full">
            {isSubmittingDecision ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Recording Decision...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Record Authorization</span>
              </>
            )}
          </Button>
        </form>
      </Card>

      {/* Coordinator Audit Log */}
      <Card className="lg:col-span-7 p-5 space-y-4">
        <div className="pb-2.5 border-b border-[var(--bs-border-subtle)] flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold bs-text-primary">Sanction &amp; Audit Decision Log</h3>
            <p className="text-xs bs-text-muted">Timestamped record of controller approvals, slot shifts, and rejections</p>
          </div>
          <Badge tone="neutral" className="font-mono">
            {decisions.length} recorded
          </Badge>
        </div>

        {decisions.length === 0 ? (
          <EmptyState
            title="No controller decisions logged yet"
            description="Select a maintenance task on the left and record an approval, slot modification, or rejection."
          />
        ) : (
          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {decisions.map((d, i) => {
              const tone = d.action === 'approved' ? 'S&T' : d.action === 'modified' ? 'Engineering' : 'danger';
              return (
                <div
                  key={`${d.schedule_entry_id}-${d.timestamp}-${i}`}
                  style={{ backgroundColor: 'var(--bs-surface-subtle)', borderColor: 'var(--bs-border-subtle)' }}
                  className="rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs bs-text-primary">Task {d.schedule_entry_id}</span>
                      <Badge tone={tone} className="capitalize">
                        {d.action}
                      </Badge>
                    </div>
                    <p className="text-xs bs-text-secondary">{d.note || 'Recorded via Coordinator Desk'}</p>
                  </div>
                  <span className="text-[11px] font-mono bs-text-muted shrink-0">
                    {d.timestamp ? d.timestamp.slice(0, 19).replace('T', ' ') : ''}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
