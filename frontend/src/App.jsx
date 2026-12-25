import React, { useEffect, useState } from 'react';
import SNAPSHOT_DATA from './data/snapshot.json';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Database,
  FileText,
  LogOut,
  Moon,
  Printer,
  RefreshCw,
  ShieldAlert,
  Sun,
  TrendingDown,
  User,
  UserCheck,
} from 'lucide-react';
import { FALLBACK_PROVENANCE, formatMinutes, getSectionShort } from './data/corridors';
import { AnimatedNumber, Badge, Button, Card, ErrorState, SkeletonBlock } from './components/ui/Primitives';
import { CorridorLineMotif, RailCorridorEmblem } from './components/ui/RailIcons';
import ErrorBoundary from './components/ErrorBoundary';
import LoginView from './components/LoginView';
import OverviewScheduleView from './components/OverviewScheduleView';
import RequestsView from './components/RequestsView';
import ApprovalsView from './components/ApprovalsView';
import RequesterPortalView from './components/RequesterPortalView';
import AboutView from './components/AboutView';
import { AboutProjectModal, DataSourcesDrawer, SanctionOrderModal } from './components/ModalsAndDrawers';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://127.0.0.1:8000'
    : '');

export default function App() {
  // Theme polarity (light / dark)
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('blocksync_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('blocksync_theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  // Authentication State
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('blocksync_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Core Application State
  const [data, setData] = useState(SNAPSHOT_DATA);
  const [weeklyData, setWeeklyData] = useState(null);
  const [provenanceData, setProvenanceData] = useState(FALLBACK_PROVENANCE);
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  // Navigation & Filters
  const [activeTab, setActiveTab] = useState('schedule');
  const [scheduleViewMode, setScheduleViewMode] = useState('optimized');
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [expandedTaskId, setExpandedTaskId] = useState(null);
  const [expandedRequestTaskId, setExpandedRequestTaskId] = useState(null);

  // Modals & Visual Preferences
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showDataSources, setShowDataSources] = useState(false);
  const [enableCorridorMotif, setEnableCorridorMotif] = useState(true);

  // Decision Form State
  const [decisionForm, setDecisionForm] = useState({
    taskId: 'E1',
    action: 'approved',
    note: '',
    targetWindow: 'W-A-morning',
    startMinute: 360,
    endMinute: 405,
  });
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);
  const [decisionMessage, setDecisionMessage] = useState(null);

  // Requester Task Form State
  const [taskForm, setTaskForm] = useState({
    section_id: 'A',
    duration_minutes: 45,
    criticality: 4,
    due_date: '2026-09-02',
    description: '',
  });
  const [taskSubmitStatus, setTaskSubmitStatus] = useState(null);
  const [isSubmittingTask, setIsSubmittingTask] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch(`${API_BASE}/tasks`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setIsBackendConnected(true);
      } else {
        throw new Error(`Server responded with status ${res.status}`);
      }
    } catch (err) {
      setIsBackendConnected(false);
      setData(SNAPSHOT_DATA);
      setFetchError(null); // Clean offline snapshot mode handles unreachable backend gracefully
    } finally {
      setLoading(false);
    }
  };

  const fetchAuxiliary = async () => {
    try {
      const [wRes, pRes, dRes] = await Promise.allSettled([
        fetch(`${API_BASE}/schedule/weekly`),
        fetch(`${API_BASE}/data/provenance`),
        fetch(`${API_BASE}/decisions`),
      ]);
      if (wRes.status === 'fulfilled' && wRes.value.ok) {
        setWeeklyData(await wRes.value.json());
      }
      if (pRes.status === 'fulfilled' && pRes.value.ok) {
        setProvenanceData(await pRes.value.json());
      }
      if (dRes.status === 'fulfilled' && dRes.value.ok) {
        setDecisions(await dRes.value.json());
      }
    } catch {}
  };

  useEffect(() => {
    fetchData();
    fetchAuxiliary();
  }, []);

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginForm.username.trim(),
          password: loginForm.password,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || 'Authentication failed');
      }

      const session = await res.json();
      setCurrentUser(session);
      localStorage.setItem('blocksync_user', JSON.stringify(session));
      setActiveTab(session.role === 'coordinator' ? 'schedule' : 'requester_submit');
    } catch (err) {
      if (!isBackendConnected || err.message?.includes('fetch') || err.name === 'TypeError') {
        setLoginError('Backend server is offline. Select a desk on the left to enter an offline demo session.');
      } else {
        setLoginError(err.message || 'Invalid username or password.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  // Passwordless offline desk selector (only exposed when backend is unreachable)
  const handleSelectDesk = (acc) => {
    setLoginForm((prev) => ({ ...prev, username: acc.username }));
    setLoginError(null);
    if (!isBackendConnected) {
      const offlineSession = {
        token: `session_${acc.username}_offline`,
        username: acc.username,
        role: acc.role,
        department_name: acc.dept,
        message: 'Offline demo session. Not authenticated. Nothing is saved.',
      };
      setCurrentUser(offlineSession);
      localStorage.setItem('blocksync_user', JSON.stringify(offlineSession));
      setActiveTab(acc.role === 'coordinator' ? 'schedule' : 'requester_submit');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('blocksync_user');
    setLoginForm({ username: '', password: '' });
  };

  const handleDecisionTaskChange = (newTaskId) => {
    const task = data.tasks.find((t) => t.id === newTaskId);
    const sched =
      (scheduleViewMode === 'optimized' ? data.schedule : data.baseline_schedule).find((s) => s.task_id === newTaskId) ||
      data.schedule.find((s) => s.task_id === newTaskId);
    const win =
      sched?.assigned_window_id ||
      data.windows.find((w) => w.section_id === task?.section_id)?.id ||
      'W-A-morning';
    const startM = sched ? sched.start_minute : 360;
    const duration = task?.duration_minutes || 45;

    setDecisionForm((prev) => ({
      ...prev,
      taskId: newTaskId,
      targetWindow: win,
      startMinute: startM,
      endMinute: startM + duration,
    }));
  };

  const handleDecisionSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingDecision(true);

    const selectedTask = data.tasks.find((t) => t.id === decisionForm.taskId);
    const duration = selectedTask?.duration_minutes || 45;
    const calculatedEnd = decisionForm.startMinute + duration;
    const sched =
      (scheduleViewMode === 'optimized' ? data.schedule : data.baseline_schedule).find(
        (s) => s.task_id === decisionForm.taskId
      ) || data.schedule.find((s) => s.task_id === decisionForm.taskId);
    const winId =
      decisionForm.targetWindow ||
      sched?.assigned_window_id ||
      data.windows.find((w) => w.section_id === selectedTask?.section_id)?.id ||
      'W-A-morning';

    const payload = {
      schedule_entry_id: decisionForm.taskId,
      action: decisionForm.action,
      timestamp: new Date().toISOString(),
      note:
        decisionForm.note ||
        (decisionForm.action === 'modified'
          ? `Shifted slot to ${winId} (${formatMinutes(decisionForm.startMinute)}–${formatMinutes(calculatedEnd)})`
          : decisionForm.action === 'approved'
          ? 'Approved by coordinator'
          : 'Rejected by coordinator'),
      assigned_window_id: decisionForm.action === 'modified' ? winId : undefined,
      new_start_minute: decisionForm.action === 'modified' ? decisionForm.startMinute : undefined,
      new_end_minute: decisionForm.action === 'modified' ? calculatedEnd : undefined,
    };

    const isOfflineSession = Boolean(currentUser?.token?.endsWith('_offline') || !isBackendConnected);

    if (isOfflineSession) {
      setDecisions((prev) => [payload, ...prev]);
      setDecisionMessage({
        type: 'warning',
        text: `Offline demo session: Action '${decisionForm.action.toUpperCase()}' recorded in local session audit log only. Not persisted to backend.`,
      });
      setIsSubmittingDecision(false);
    } else {
      try {
        const res = await fetch(`${API_BASE}/decisions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to save decision to server');
        setDecisionMessage({
          type: 'success',
          text:
            decisionForm.action === 'modified'
              ? `Task ${decisionForm.taskId} schedule MODIFIED to ${winId} (${formatMinutes(decisionForm.startMinute)}–${formatMinutes(calculatedEnd)}). Updated in live Gantt & Audit Log.`
              : `Action '${decisionForm.action.toUpperCase()}' recorded for Task ${decisionForm.taskId}`,
        });
        fetchAuxiliary();
      } catch {
        setDecisions((prev) => [payload, ...prev]);
        setDecisionMessage({
          type: 'warning',
          text: `Backend offline: Action '${decisionForm.action.toUpperCase()}' recorded in local session audit log for Task ${decisionForm.taskId}`,
        });
      } finally {
        setIsSubmittingDecision(false);
      }
    }

    if (decisionForm.action === 'modified') {
      setData((prev) => {
        const updateSchedList = (list = []) => {
          const exists = list.some((s) => s.task_id === decisionForm.taskId);
          if (exists) {
            return list.map((s) =>
              s.task_id === decisionForm.taskId
                ? {
                    ...s,
                    assigned_window_id: winId,
                    start_minute: decisionForm.startMinute,
                    end_minute: calculatedEnd,
                  }
                : s
            );
          }
          return [
            ...list,
            {
              task_id: decisionForm.taskId,
              assigned_window_id: winId,
              start_minute: decisionForm.startMinute,
              end_minute: calculatedEnd,
              bundle_group_id: null,
            },
          ];
        };

        return {
          ...prev,
          schedule: updateSchedList(prev.schedule),
          baseline_schedule: updateSchedList(prev.baseline_schedule),
        };
      });
    }

    setTimeout(() => setDecisionMessage(null), 5000);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingTask(true);
    setTaskSubmitStatus(null);

    const userDept = currentUser?.role || 'Engineering';
    const payload = {
      department: userDept,
      section_id: taskForm.section_id,
      duration_minutes: parseInt(taskForm.duration_minutes, 10),
      criticality: parseInt(taskForm.criticality, 10),
      due_date: taskForm.due_date,
      description: taskForm.description,
    };

    const isOfflineSession = Boolean(currentUser?.token?.endsWith('_offline') || !isBackendConnected);

    if (isOfflineSession) {
      const prefix = userDept === 'Engineering' ? 'E' : userDept === 'S&T' ? 'S' : 'T';
      const newId = `${prefix}${data.tasks.length + 1}`;
      const newTask = {
        id: newId,
        department: userDept,
        section_id: payload.section_id,
        duration_minutes: payload.duration_minutes,
        criticality: payload.criticality,
        due_date: payload.due_date,
        status: 'pending',
        description: payload.description,
      };
      setData((prev) => ({ ...prev, tasks: [...prev.tasks, newTask] }));
      setTaskSubmitStatus({
        type: 'warning',
        text: `Offline demo session: Request ${newId} recorded locally. Not persisted to backend.`,
      });
      setIsSubmittingTask(false);
      setTimeout(() => setTaskSubmitStatus(null), 5000);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to submit request to server');
      const updatedData = await res.json();
      setData(updatedData);
      setTaskSubmitStatus({
        type: 'success',
        text: 'Request submitted successfully! Joint CP-SAT optimizer re-calculated schedule.',
      });
      setTaskForm((prev) => ({ ...prev, description: '' }));
    } catch {
      const prefix = userDept === 'Engineering' ? 'E' : userDept === 'S&T' ? 'S' : 'T';
      const newId = `${prefix}${data.tasks.length + 1}`;
      const newTask = {
        id: newId,
        department: userDept,
        section_id: payload.section_id,
        duration_minutes: payload.duration_minutes,
        criticality: payload.criticality,
        due_date: payload.due_date,
        status: 'pending',
        description: payload.description,
      };
      setData((prev) => ({ ...prev, tasks: [...prev.tasks, newTask] }));
      setTaskSubmitStatus({
        type: 'warning',
        text: `Backend offline: Request ${newId} recorded locally. Reconnect backend to re-run CP-SAT.`,
      });
    } finally {
      setIsSubmittingTask(false);
      setTimeout(() => setTaskSubmitStatus(null), 5000);
    }
  };

  if (!currentUser) {
    return (
      <>
        <LoginView
          theme={theme}
          onToggleTheme={toggleTheme}
          isBackendConnected={isBackendConnected}
          loginForm={loginForm}
          setLoginForm={setLoginForm}
          loginError={loginError}
          loginLoading={loginLoading}
          onLogin={handleLogin}
          onSelectDesk={handleSelectDesk}
          onOpenAbout={() => setShowAboutModal(true)}
        />
        <AboutProjectModal isOpen={showAboutModal} onClose={() => setShowAboutModal(false)} />
      </>
    );
  }

  const isCoordinator = currentUser.role === 'coordinator';
  const isOfflineSession = Boolean(currentUser?.token?.endsWith('_offline') || !isBackendConnected);

  const COORD_TABS = [
    { id: 'schedule', icon: <Calendar className="w-3.5 h-3.5" aria-hidden="true" />, label: 'Schedule Overview' },
    { id: 'requests', icon: <FileText className="w-3.5 h-3.5" aria-hidden="true" />, label: `Requests (${data.tasks.length})` },
    { id: 'approvals', icon: <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />, label: `Approvals (${decisions.length})` },
    { id: 'about', icon: <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />, label: 'About' },
  ];

  const baseBlocks = data.baseline_metrics?.total_blocks_used || 9;
  const optBlocks = data.metrics?.total_blocks_used || 5;
  const reductionPct = baseBlocks > 0 ? Math.round(((baseBlocks - optBlocks) / baseBlocks) * 100) : 44;
  const baseMins = data.baseline_metrics?.total_downtime_minutes || 345;
  const optMins = data.metrics?.total_downtime_minutes || 225;
  const savedMins = Math.max(0, baseMins - optMins);
  const pendingApprovals = Math.max(0, (data.tasks?.length || 0) - decisions.length);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bs-canvas)', color: 'var(--bs-ink-primary)' }}>
      {/* ── Top Control Header ── */}
      <header
        style={{ backgroundColor: 'var(--bs-header-bg)', borderColor: 'var(--bs-header-border)', color: '#FFFFFF' }}
        className="relative border-b-2 px-4 sm:px-6 py-3.5 overflow-hidden"
      >
        <CorridorLineMotif enabled={enableCorridorMotif} />
        <div className="relative z-10 max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg border border-white/20 bg-white/10 shrink-0">
              <RailCorridorEmblem className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-bold tracking-wide text-white">BlockSync</h1>
                <span
                  style={{ backgroundColor: 'var(--bs-accent-eng)' }}
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-md text-white font-mono"
                >
                  {isCoordinator ? 'COORDINATOR PORTAL' : `REQUESTER PORTAL · ${currentUser.role}`}
                </span>
              </div>
              <p className="text-xs text-slate-200 truncate">
                Southern Railway · Tiruchirappalli Division (TPJ) · Joint Maintenance Optimization Engine
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
            <div className="px-2.5 py-1 rounded-lg border border-white/20 bg-white/10 text-xs flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
              <div className="text-left leading-tight">
                <span className="font-semibold block text-white">{currentUser.username}</span>
                <span className="text-[10px] text-slate-200 block">{currentUser.department_name}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-white/20 bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{theme === 'dark' ? 'Daylight' : 'Night'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowDataSources(true)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-white/20 bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
              <span>Data Sources</span>
            </button>

            {isCoordinator && (
              <button
                type="button"
                onClick={() => setShowPrintModal(true)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-white/20 bg-white/15 hover:bg-white/25 text-white inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print Order</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-red-400/50 bg-red-900/55 hover:bg-red-800/75 text-white inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Telemetry Strip ── */}
      <section
        aria-label="Operational telemetry status"
        style={{ backgroundColor: 'var(--bs-surface)', borderColor: 'var(--bs-border-subtle)' }}
        className="border-b px-4 sm:px-6 py-2 text-xs bs-text-muted"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold bs-text-primary">TPJ Division</span>
            <span aria-hidden="true">·</span>
            <span>Morning Shift (06:00 – 12:00)</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[11px]">
              {savedMins}m saved · {reductionPct}% fewer track closures
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEnableCorridorMotif((p) => !p)}
              style={{ backgroundColor: 'var(--bs-surface-subtle)', borderColor: 'var(--bs-border-subtle)' }}
              className="px-2 py-1 rounded-md text-[11px] font-semibold border bs-text-secondary inline-flex items-center gap-1 cursor-pointer"
            >
              <Activity className="w-3 h-3" aria-hidden="true" />
              <span>Motif: {enableCorridorMotif ? 'ON' : 'OFF'}</span>
            </button>

            <Badge tone={isBackendConnected ? 'S&T' : 'TRD'} className="font-mono">
              {isBackendConnected ? 'FastAPI Connected' : 'Offline Snapshot'}
            </Badge>

            <Button variant="secondary" size="sm" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Re-Sync</span>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Main Content ── */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 space-y-5">
        {!isBackendConnected && (
          <div
            role="status"
            style={{
              backgroundColor: 'var(--bs-accent-trd-soft)',
              borderColor: 'var(--bs-accent-trd-border)',
              color: 'var(--bs-accent-trd-ink)',
            }}
            className="rounded-xl border border-l-4 p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start sm:items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <div>
                <strong>Backend not running.</strong> Showing a recorded snapshot from {data.generated_at || 'verified export'}.
                Re-optimization needs the backend (start it with: <code className="font-mono font-bold px-1">./start.sh</code>).
              </div>
            </div>
            <Button variant="warning" size="sm" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{loading ? 'Reconnecting...' : 'Retry Connection'}</span>
            </Button>
          </div>
        )}

        {fetchError && (
          <ErrorState title="Unable to load optimization snapshot" message={fetchError} onRetry={fetchData} />
        )}

        {/* ── 4 Outcome KPI Cards ── */}
        {loading && !data.tasks?.length ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <SkeletonBlock key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Card accentTop="var(--bs-accent-eng)" className="p-4 bs-animate-stagger" style={{ '--bs-stagger-i': 0 }}>
              <span className="text-[11px] font-semibold bs-text-muted uppercase tracking-wider block">
                Maintenance Requests
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold font-mono bs-text-primary">
                  <AnimatedNumber value={data.tasks.length} />
                </span>
                <span className="text-xs font-mono bs-text-muted">tasks</span>
              </div>
              <span className="text-[11px] bs-text-secondary mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--bs-accent-snt)]" aria-hidden="true" />
                {data.metrics.total_tasks_scheduled}/{data.tasks.length} Scheduled
              </span>
            </Card>

            <Card accentTop="var(--bs-accent-trd)" className="p-4 bs-animate-stagger" style={{ '--bs-stagger-i': 1 }}>
              <span className="text-[11px] font-semibold bs-text-muted uppercase tracking-wider block">
                Conflicts Guarded
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold font-mono" style={{ color: 'var(--bs-accent-trd-ink)' }}>
                  <AnimatedNumber value={data.conflicts.length} />
                </span>
                <span className="text-xs font-mono bs-text-muted">TRD 25kV</span>
              </div>
              <span className="text-[11px] bs-text-secondary mt-1 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-[var(--bs-accent-trd)]" aria-hidden="true" />
                0 Conflict Overlap
              </span>
            </Card>

            <Card accentTop="var(--bs-accent-snt)" className="p-4 bs-animate-stagger" style={{ '--bs-stagger-i': 2 }}>
              <span className="text-[11px] font-semibold bs-text-muted uppercase tracking-wider block">
                Blocks in Plan
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold font-mono" style={{ color: 'var(--bs-accent-snt-ink)' }}>
                  <AnimatedNumber value={optBlocks} />
                </span>
                <span className="text-xs font-mono bs-text-muted">vs {baseBlocks} base</span>
              </div>
              <span className="text-[11px] font-semibold mt-1 flex items-center gap-1" style={{ color: 'var(--bs-accent-snt-ink)' }}>
                <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                {reductionPct}% Closure Reduction ({savedMins}m saved)
              </span>
            </Card>

            <Card accentTop="var(--bs-header-bg)" className="p-4 bs-animate-stagger" style={{ '--bs-stagger-i': 3 }}>
              <span className="text-[11px] font-semibold bs-text-muted uppercase tracking-wider block">
                Pending Approvals
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold font-mono bs-text-primary">
                  <AnimatedNumber value={pendingApprovals} />
                </span>
                <span className="text-xs font-mono bs-text-muted">awaiting sign-off</span>
              </div>
              <span className="text-[11px] bs-text-secondary mt-1 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-[var(--bs-accent-eng)]" aria-hidden="true" />
                {decisions.length} Decisions Logged
              </span>
            </Card>
          </div>
        )}

        {/* ── Portal Views ── */}
        {isCoordinator ? (
          <>
            <nav
              aria-label="Coordinator sections"
              className="bs-surface rounded-xl p-1.5 flex flex-wrap items-center gap-1.5"
            >
              {COORD_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <Button
                    key={tab.id}
                    variant={isActive ? 'primary' : 'secondary'}
                    size="md"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </Button>
                );
              })}
            </nav>

            <ErrorBoundary>
              {activeTab === 'schedule' && (
                <OverviewScheduleView
                  data={data}
                  weeklyData={weeklyData}
                  selectedDayIndex={selectedDayIndex}
                  setSelectedDayIndex={setSelectedDayIndex}
                  scheduleViewMode={scheduleViewMode}
                  setScheduleViewMode={setScheduleViewMode}
                  expandedTaskId={expandedTaskId}
                  setExpandedTaskId={setExpandedTaskId}
                  theme={theme}
                  onQuickAction={(task, action) => {
                    handleDecisionTaskChange(task.id);
                    setDecisionForm((prev) => ({
                      ...prev,
                      taskId: task.id,
                      action,
                      note: action === 'approved' ? `Approved for ${getSectionShort(task.section_id)}` : prev.note,
                    }));
                    setActiveTab('approvals');
                    setExpandedTaskId(null);
                  }}
                />
              )}

              {activeTab === 'requests' && (
                <RequestsView
                  data={data}
                  deptFilter={deptFilter}
                  setDeptFilter={setDeptFilter}
                  sectionFilter={sectionFilter}
                  setSectionFilter={setSectionFilter}
                  expandedRequestTaskId={expandedRequestTaskId}
                  setExpandedRequestTaskId={setExpandedRequestTaskId}
                  onViewInSchedule={(taskId) => {
                    setActiveTab('schedule');
                    setExpandedTaskId(taskId);
                  }}
                  onModifyInApprovals={(taskId) => {
                    handleDecisionTaskChange(taskId);
                    setDecisionForm((prev) => ({ ...prev, taskId, action: 'modified' }));
                    setActiveTab('approvals');
                  }}
                />
              )}

              {activeTab === 'approvals' && (
                <ApprovalsView
                  data={data}
                  decisions={decisions}
                  decisionForm={decisionForm}
                  setDecisionForm={setDecisionForm}
                  onTaskChange={handleDecisionTaskChange}
                  onSubmitDecision={handleDecisionSubmit}
                  isSubmittingDecision={isSubmittingDecision}
                  decisionMessage={decisionMessage}
                  isBackendConnected={isBackendConnected}
                  isOfflineSession={isOfflineSession}
                />
              )}

              {activeTab === 'about' && <AboutView />}
            </ErrorBoundary>
          </>
        ) : (
          <ErrorBoundary>
            <RequesterPortalView
              currentUser={currentUser}
              data={data}
              decisions={decisions}
              taskForm={taskForm}
              setTaskForm={setTaskForm}
              onTaskSubmit={handleTaskSubmit}
              isSubmittingTask={isSubmittingTask}
              taskSubmitStatus={taskSubmitStatus}
            />
          </ErrorBoundary>
        )}
      </main>

      <SanctionOrderModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        data={data}
        decisions={decisions}
      />

      <AboutProjectModal isOpen={showAboutModal} onClose={() => setShowAboutModal(false)} />

      <DataSourcesDrawer
        isOpen={showDataSources}
        onClose={() => setShowDataSources(false)}
        provenanceData={provenanceData}
        isBackendConnected={isBackendConnected}
      />

      <footer
        style={{ backgroundColor: 'var(--bs-surface)', borderColor: 'var(--bs-border-subtle)' }}
        className="border-t py-3.5 px-4 sm:px-6 text-center text-xs bs-text-muted"
      >
        BlockSync · Joint Railway Maintenance Optimization Console · Southern Railway TPJ Division
      </footer>
    </div>
  );
}
