import React from 'react';
import {
  AlertTriangle,
  Check,
  Info,
  PlusCircle,
  RefreshCw,
  Send,
} from 'lucide-react';
import { formatMinutes, getSectionName } from '../data/corridors';
import { Badge, Button, Card, EmptyState, getPriorityMeta } from './ui/Primitives';

export default function RequesterPortalView({
  currentUser,
  data,
  decisions,
  taskForm,
  setTaskForm,
  onTaskSubmit,
  isSubmittingTask,
  taskSubmitStatus,
}) {
  const userDept = currentUser?.role || 'Engineering';
  const myDepartmentTasks = (data.tasks || []).filter((t) => t.department === userDept);

  const getConflictAdvisor = (selectedSec) => {
    const sectionTasks = (data.tasks || []).filter((t) => t.section_id === selectedSec);
    const hasTRD = sectionTasks.some((t) => t.department === 'TRD');
    const hasEngOrST = sectionTasks.some((t) => t.department === 'Engineering' || t.department === 'S&T');

    if (userDept === 'TRD') {
      return {
        tone: 'TRD',
        title: '25kV Power Isolation Guardrail',
        text: `Requires overhead traction de-energization on ${getSectionName(selectedSec)}. CP-SAT will keep this block isolated from Civil/S&T work.`,
      };
    }
    if (hasTRD) {
      return {
        tone: 'Engineering',
        title: 'Compatible Bundling Beside TRD Isolation',
        text: `Active TRD isolation work exists on ${getSectionName(selectedSec)}. Compatible Engineering/S&T work bundles cleanly around the power cut.`,
      };
    }
    if (hasEngOrST) {
      return {
        tone: 'S&T',
        title: 'High Co-Location Synergy Detected',
        text: `Compatible ${userDept === 'Engineering' ? 'S&T' : 'Engineering'} requests already exist on ${getSectionName(selectedSec)} and can share one closure.`,
      };
    }
    return {
      tone: 'neutral',
      title: 'Standard Track Slot Assignment',
      text: `No active conflicts on ${getSectionName(selectedSec)}. Scheduled inside the authorized timetable window.`,
    };
  };

  const advisor = getConflictAdvisor(taskForm.section_id);
  const advisorColors =
    advisor.tone === 'TRD'
      ? { bg: 'var(--bs-accent-trd-soft)', border: 'var(--bs-accent-trd-border)', ink: 'var(--bs-accent-trd-ink)' }
      : advisor.tone === 'S&T'
      ? { bg: 'var(--bs-accent-snt-soft)', border: 'var(--bs-accent-snt-border)', ink: 'var(--bs-accent-snt-ink)' }
      : { bg: 'var(--bs-accent-eng-soft)', border: 'var(--bs-accent-eng-border)', ink: 'var(--bs-accent-eng-ink)' };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 bs-animate-enter">
      {/* Request Submission Form */}
      <Card className="lg:col-span-5 p-5 space-y-4">
        <div className="pb-3 border-b border-[var(--bs-border-subtle)] flex items-center justify-between gap-2">
          <h2 className="text-base font-bold bs-text-primary flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-[var(--bs-accent-eng)]" aria-hidden="true" />
            Submit Maintenance Request
          </h2>
          <Badge tone={userDept}>{userDept} Desk</Badge>
        </div>

        {taskSubmitStatus && (
          <div
            role="status"
            style={
              taskSubmitStatus.type === 'warning'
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
            className="p-3 border-l-4 rounded-lg text-xs flex items-start gap-2"
          >
            <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{taskSubmitStatus.text}</span>
          </div>
        )}

        <form onSubmit={onTaskSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="req-dept" className="block text-xs font-semibold bs-text-primary mb-1">
              Applying Department
            </label>
            <input
              id="req-dept"
              type="text"
              disabled
              value={`${userDept} (${currentUser.department_name})`}
              style={{
                backgroundColor: 'var(--bs-surface-subtle)',
                borderColor: 'var(--bs-border-subtle)',
                color: 'var(--bs-ink-muted)',
              }}
              className="w-full border rounded-lg px-3 py-2 text-xs font-medium cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="req-section" className="block text-xs font-semibold bs-text-primary mb-1">
              Track Section (TPJ Division)
            </label>
            <select
              id="req-section"
              value={taskForm.section_id}
              onChange={(e) => setTaskForm((prev) => ({ ...prev, section_id: e.target.value }))}
              style={{
                backgroundColor: 'var(--bs-surface-subtle)',
                borderColor: 'var(--bs-border-subtle)',
                color: 'var(--bs-ink-primary)',
              }}
              className="w-full border rounded-lg px-3 py-2 text-xs"
            >
              <option value="A">Section A: Tiruchirappalli Jn – Srirangam (TPJ – SRGM)</option>
              <option value="B">Section B: Tiruchirappalli Jn – Golden Rock (TPJ – GOC)</option>
              <option value="C">Section C: Tiruchirappalli Jn – Karur Jn (TPJ – KRR)</option>
            </select>
          </div>

          <div
            style={{ backgroundColor: advisorColors.bg, borderColor: advisorColors.border, color: advisorColors.ink }}
            className="p-3.5 rounded-xl border text-xs space-y-1"
          >
            <div className="flex items-center gap-1.5 font-bold">
              {advisor.tone === 'TRD' ? (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{advisor.title}</span>
            </div>
            <p className="text-[11px] leading-relaxed">{advisor.text}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="req-duration" className="block text-xs font-semibold bs-text-primary mb-1">
                Duration (Minutes)
              </label>
              <input
                id="req-duration"
                type="number"
                min={15}
                max={180}
                step={5}
                required
                value={taskForm.duration_minutes}
                onChange={(e) => setTaskForm((prev) => ({ ...prev, duration_minutes: e.target.value }))}
                style={{
                  backgroundColor: 'var(--bs-surface-subtle)',
                  borderColor: 'var(--bs-border-subtle)',
                  color: 'var(--bs-ink-primary)',
                }}
                className="w-full border rounded-lg px-3 py-2 text-xs font-mono"
              />
            </div>

            <div>
              <label htmlFor="req-crit" className="block text-xs font-semibold bs-text-primary mb-1">
                Criticality Rating
              </label>
              <select
                id="req-crit"
                value={taskForm.criticality}
                onChange={(e) => setTaskForm((prev) => ({ ...prev, criticality: e.target.value }))}
                style={{
                  backgroundColor: 'var(--bs-surface-subtle)',
                  borderColor: 'var(--bs-border-subtle)',
                  color: 'var(--bs-ink-primary)',
                }}
                className="w-full border rounded-lg px-3 py-2 text-xs"
              >
                <option value={5}>Priority 5 (Safety Critical)</option>
                <option value={4}>Priority 4 (High Urgency Overdue)</option>
                <option value={3}>Priority 3 (Standard Scheduled)</option>
                <option value={2}>Priority 2 (Routine Preventive)</option>
                <option value={1}>Priority 1 (Low Urgency)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="req-due" className="block text-xs font-semibold bs-text-primary mb-1">
              Target Execution Date
            </label>
            <input
              id="req-due"
              type="date"
              required
              value={taskForm.due_date}
              onChange={(e) => setTaskForm((prev) => ({ ...prev, due_date: e.target.value }))}
              style={{
                backgroundColor: 'var(--bs-surface-subtle)',
                borderColor: 'var(--bs-border-subtle)',
                color: 'var(--bs-ink-primary)',
              }}
              className="w-full border rounded-lg px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label htmlFor="req-desc" className="block text-xs font-semibold bs-text-primary mb-1">
              Work Description / Equipment Reference
            </label>
            <input
              id="req-desc"
              type="text"
              value={taskForm.description}
              onChange={(e) => setTaskForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="e.g. Point machine overhaul at GOC Yard KM 340/12"
              style={{
                backgroundColor: 'var(--bs-surface-subtle)',
                borderColor: 'var(--bs-border-subtle)',
                color: 'var(--bs-ink-primary)',
              }}
              className="w-full border rounded-lg px-3 py-2 text-xs"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" disabled={isSubmittingTask} className="w-full">
            {isSubmittingTask ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Running CP-SAT Slot Assignment...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Submit Maintenance Block Request</span>
              </>
            )}
          </Button>
        </form>
      </Card>

      {/* Department's Own Requests Table */}
      <Card className="lg:col-span-7 p-5 space-y-4">
        <div className="pb-3 border-b border-[var(--bs-border-subtle)] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold bs-text-primary">
              My Department's Block Requests ({myDepartmentTasks.length})
            </h2>
            <p className="text-xs bs-text-muted">Live CP-SAT window assignments and controller status</p>
          </div>
        </div>

        {myDepartmentTasks.length === 0 ? (
          <EmptyState
            title="No requests submitted yet"
            description={`Use the form on the left to submit a maintenance block request for ${userDept}.`}
          />
        ) : (
          <div className="overflow-x-auto border border-[var(--bs-border-subtle)] rounded-xl" tabIndex={0} role="region" aria-label="My department block requests table">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr style={{ backgroundColor: 'var(--bs-surface-subtle)' }} className="border-b border-[var(--bs-border-subtle)] bs-text-primary font-semibold">
                  <th className="py-2.5 px-3">ID</th>
                  <th className="py-2.5 px-3">Corridor</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Duration</th>
                  <th className="py-2.5 px-3">Priority</th>
                  <th className="py-2.5 px-3">Assigned Slot</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bs-border-subtle)]">
                {myDepartmentTasks.map((task) => {
                  const sched = (data.schedule || []).find((s) => s.task_id === task.id);
                  const decision = (decisions || []).find((d) => d.schedule_entry_id === task.id);
                  const pMeta = getPriorityMeta(task.criticality);

                  return (
                    <tr key={task.id} className="hover:bg-[var(--bs-surface-subtle)] transition">
                      <td className="py-2.5 px-3 font-mono font-bold bs-text-primary">{task.id}</td>
                      <td className="py-2.5 px-3 font-semibold bs-text-primary">{getSectionName(task.section_id)}</td>
                      <td className="py-2.5 px-3 bs-text-secondary max-w-xs">{task.description || '—'}</td>
                      <td className="py-2.5 px-3 font-mono bs-text-secondary">{task.duration_minutes}m</td>
                      <td className="py-2.5 px-3">
                        <div className="flex flex-col gap-1">
                          <Badge tone={pMeta.tone}>{pMeta.label}</Badge>
                          {task.ml_priority_score && (
                            <span className="text-[10px] font-mono bs-text-muted">ML {task.ml_priority_score.toFixed(1)}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] bs-text-primary">
                        {sched ? (
                          <span>
                            {formatMinutes(sched.start_minute)}–{formatMinutes(sched.end_minute)}
                            {sched.bundle_group_id && (
                              <span className="block text-[10px]" style={{ color: 'var(--bs-accent-snt-ink)' }}>
                                Bundled
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="bs-text-muted">Queued</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        {decision ? (
                          <Badge
                            tone={
                              decision.action === 'approved'
                                ? 'S&T'
                                : decision.action === 'modified'
                                ? 'Engineering'
                                : 'danger'
                            }
                            className="capitalize"
                          >
                            {decision.action}
                          </Badge>
                        ) : (
                          <Badge tone="S&T">Scheduled</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
