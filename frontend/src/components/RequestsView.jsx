import React, { useState } from 'react';
import { Calendar, ChevronDown, Clock, GitMerge, Search, XCircle } from 'lucide-react';
import { formatMinutes, getSectionName } from '../data/corridors';
import { Badge, Button, Card, EmptyState, getPriorityMeta } from './ui/Primitives';
import ConflictSynergyGraph from './ConflictSynergyGraph';

export default function RequestsView({
  data,
  deptFilter,
  setDeptFilter,
  sectionFilter,
  setSectionFilter,
  expandedRequestTaskId,
  setExpandedRequestTaskId,
  onViewInSchedule,
  onModifyInApprovals,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTasks = (data.tasks || []).filter((t) => {
    if (deptFilter !== 'ALL' && t.department !== deptFilter) return false;
    if (sectionFilter !== 'ALL' && t.section_id !== sectionFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const hay = `${t.id} ${t.department} ${getSectionName(t.section_id)} ${t.description || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const getConflictsForTask = (id) => (data.conflicts || []).filter((c) => c.task_id_1 === id || c.task_id_2 === id);
  const getSynergiesForTask = (id) => (data.synergies || []).filter((s) => s.task_id_1 === id || s.task_id_2 === id);

  return (
    <div className="space-y-5 bs-animate-enter">
      <ConflictSynergyGraph
        tasks={data.tasks}
        conflicts={data.conflicts}
        synergies={data.synergies}
        onSelectTask={(id) => {
          setDeptFilter('ALL');
          setSectionFilter('ALL');
          setExpandedRequestTaskId(id);
        }}
      />

      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[var(--bs-border-subtle)]">
          <div>
            <h2 className="text-base font-bold bs-text-primary">Maintenance Requests Backlog</h2>
            <p className="text-xs bs-text-muted">Click any request row to inspect its CP-SAT slot, ML priority driver, and dependencies</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 bs-text-muted absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <label htmlFor="req-search" className="sr-only">Search requests</label>
              <input
                id="req-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by ID or work..."
                style={{
                  backgroundColor: 'var(--bs-surface-subtle)',
                  borderColor: 'var(--bs-border-subtle)',
                  color: 'var(--bs-ink-primary)',
                }}
                className="border rounded-lg pl-8 pr-3 py-1.5 text-xs w-44"
              />
            </div>

            <div>
              <label htmlFor="dept-filter" className="sr-only">Department</label>
              <select
                id="dept-filter"
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                style={{
                  backgroundColor: 'var(--bs-surface-subtle)',
                  borderColor: 'var(--bs-border-subtle)',
                  color: 'var(--bs-ink-primary)',
                }}
                className="border rounded-lg px-2.5 py-1.5 text-xs"
              >
                <option value="ALL">All Departments</option>
                <option value="Engineering">Engineering</option>
                <option value="S&T">S&amp;T</option>
                <option value="TRD">TRD</option>
              </select>
            </div>

            <div>
              <label htmlFor="section-filter" className="sr-only">Track Section</label>
              <select
                id="section-filter"
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value)}
                style={{
                  backgroundColor: 'var(--bs-surface-subtle)',
                  borderColor: 'var(--bs-border-subtle)',
                  color: 'var(--bs-ink-primary)',
                }}
                className="border rounded-lg px-2.5 py-1.5 text-xs"
              >
                <option value="ALL">All Corridors</option>
                <option value="A">Section A (TPJ–SRGM)</option>
                <option value="B">Section B (TPJ–GOC)</option>
                <option value="C">Section C (TPJ–KRR)</option>
              </select>
            </div>
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <EmptyState
            title="No matching maintenance requests"
            description="Adjust the department, corridor, or search filter to see the active backlog."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setDeptFilter('ALL');
                  setSectionFilter('ALL');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto border border-[var(--bs-border-subtle)] rounded-xl" tabIndex={0} role="region" aria-label="Maintenance requests backlog table">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr style={{ backgroundColor: 'var(--bs-surface-subtle)' }} className="border-b border-[var(--bs-border-subtle)] bs-text-primary font-semibold">
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Track Section</th>
                  <th className="py-2.5 px-3">Duration</th>
                  <th className="py-2.5 px-3">Priority</th>
                  <th className="py-2.5 px-3">Status &amp; Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bs-border-subtle)]">
                {filteredTasks.map((task) => {
                  const sched = (data.schedule || []).find((s) => s.task_id === task.id);
                  const conflicts = getConflictsForTask(task.id);
                  const synergies = getSynergiesForTask(task.id);
                  const isExpanded = expandedRequestTaskId === task.id;
                  const pMeta = getPriorityMeta(task.criticality);

                  return (
                    <React.Fragment key={task.id}>
                      <tr
                        onClick={() => setExpandedRequestTaskId(isExpanded ? null : task.id)}
                        style={isExpanded ? { backgroundColor: 'var(--bs-surface-subtle)' } : undefined}
                        className="cursor-pointer hover:bg-[var(--bs-surface-subtle)] transition"
                      >
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2">
                            <Badge tone={task.department}>{task.department}</Badge>
                            <span className="font-mono font-bold bs-text-primary">{task.id}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-semibold bs-text-primary">{getSectionName(task.section_id)}</td>
                        <td className="py-2.5 px-3 font-mono bs-text-secondary">{task.duration_minutes} min</td>
                        <td className="py-2.5 px-3">
                          <Badge tone={pMeta.tone}>{pMeta.label}</Badge>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <Badge tone="S&T">Scheduled</Badge>
                              {conflicts.length > 0 && (
                                <Badge tone="danger" className="text-[10px]">
                                  {conflicts.length} Isolation
                                </Badge>
                              )}
                              {synergies.length > 0 && (
                                <Badge tone="Engineering" className="text-[10px]">
                                  {synergies.length} Synergy
                                </Badge>
                              )}
                            </div>
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedRequestTaskId(isExpanded ? null : task.id);
                              }}
                              className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer px-2 py-1 rounded hover:bg-[var(--bs-surface)]"
                              style={{ color: 'var(--bs-accent-eng-ink)' }}
                            >
                              <span>{isExpanded ? 'Hide' : 'Details'}</span>
                              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr style={{ backgroundColor: 'var(--bs-surface-subtle)' }}>
                          <td colSpan={5} className="p-4">
                            <div className="bs-surface rounded-xl p-4 space-y-3 bs-animate-modal">
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--bs-border-subtle)]">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono font-bold bs-text-primary">Task {task.id} Specification</span>
                                  <Badge tone={task.department}>{task.department}</Badge>
                                  <span className="text-xs bs-text-muted">Due: {task.due_date || '2026-09-02'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button variant="primary" size="sm" onClick={() => onViewInSchedule(task.id)}>
                                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                                    View in Schedule
                                  </Button>
                                  <Button variant="secondary" size="sm" onClick={() => onModifyInApprovals(task.id)}>
                                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                    Modify / Authorize
                                  </Button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                                <div className="bs-surface-subtle rounded-lg p-3 space-y-1">
                                  <span className="text-[11px] font-semibold bs-text-muted block">Work Description</span>
                                  <span className="bs-text-primary font-medium leading-relaxed block">
                                    {task.description || 'Track inspection & structural integrity maintenance.'}
                                  </span>
                                </div>

                                <div className="bs-surface-subtle rounded-lg p-3 space-y-1">
                                  <span className="text-[11px] font-semibold bs-text-muted block">Assigned Timetable Window</span>
                                  {sched ? (
                                    <div>
                                      <span className="font-mono font-bold bs-text-primary block">{sched.assigned_window_id}</span>
                                      <span className="font-mono bs-text-secondary text-[11px]">
                                        {formatMinutes(sched.start_minute)} – {formatMinutes(sched.end_minute)} ({sched.end_minute - sched.start_minute}m)
                                      </span>
                                      {sched.bundle_group_id && (
                                        <div className="mt-1">
                                          <Badge tone="S&T">
                                            <GitMerge className="w-3 h-3" aria-hidden="true" />
                                            {sched.bundle_group_id}
                                          </Badge>
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="bs-text-muted">In Solver Queue</span>
                                  )}
                                </div>

                                <div className="bs-surface-subtle rounded-lg p-3 space-y-1">
                                  <span className="text-[11px] font-semibold bs-text-muted block">Priority Metrics</span>
                                  <div className="bs-text-primary">
                                    Criticality: <strong>{task.criticality}/5</strong>
                                  </div>
                                  {task.ml_priority_score && (
                                    <div className="font-mono bs-text-secondary">
                                      ML Priority: <strong>{task.ml_priority_score.toFixed(2)}</strong> (RandomForest)
                                    </div>
                                  )}
                                </div>
                              </div>

                              {(conflicts.length > 0 || synergies.length > 0) && (
                                <div className="flex flex-wrap gap-2">
                                  {conflicts.map((c, i) => {
                                    const other = c.task_id_1 === task.id ? c.task_id_2 : c.task_id_1;
                                    return (
                                      <Badge key={`c-${i}`} tone="danger">
                                        <XCircle className="w-3 h-3" aria-hidden="true" />
                                        Safety Isolation: Must separate from {other} (25kV TRD)
                                      </Badge>
                                    );
                                  })}
                                  {synergies.map((s, i) => {
                                    const other = s.task_id_1 === task.id ? s.task_id_2 : s.task_id_1;
                                    return (
                                      <Badge key={`s-${i}`} tone="S&T">
                                        <GitMerge className="w-3 h-3" aria-hidden="true" />
                                        Bundling Synergy: Co-located with {other}
                                      </Badge>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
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
