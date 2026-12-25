import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { Badge, Card } from './ui/Primitives';

export function AboutSections() {
  return (
    <div className="space-y-5 text-xs leading-relaxed">
      {/* 1. Problem & Bundling Solution */}
      <div className="bs-surface-subtle rounded-xl p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold bs-text-primary flex items-center gap-2 border-b border-[var(--bs-border-subtle)] pb-2">
          <AlertTriangle className="w-4 h-4 text-[var(--bs-accent-trd)]" aria-hidden="true" />
          1. The Operational Railway Problem &amp; Fragmentation Bottleneck
        </h3>
        <p className="bs-text-secondary">
          Maintaining track geometry, 25kV traction lines, and electronic interlocking is essential across Indian Railways' mixed-traffic corridors. Tight passenger headways severely limit maintenance block availability.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div
            style={{ backgroundColor: 'var(--bs-danger-soft)', borderColor: 'var(--bs-danger-border)' }}
            className="p-3.5 rounded-xl border space-y-1"
          >
            <h4 className="font-bold flex items-center gap-1.5" style={{ color: 'var(--bs-danger-ink)' }}>
              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Status Quo (Sequential Blocks)
            </h4>
            <p className="bs-text-secondary text-[11px]">
              Civil Engineering, S&amp;T, and TRD receive isolated line closures, multiplying corridor downtime and disrupting train punctuality.
            </p>
          </div>
          <div
            style={{ backgroundColor: 'var(--bs-accent-snt-soft)', borderColor: 'var(--bs-accent-snt-border)' }}
            className="p-3.5 rounded-xl border space-y-1"
          >
            <h4 className="font-bold flex items-center gap-1.5" style={{ color: 'var(--bs-accent-snt-ink)' }}>
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              BlockSync Solution (Joint Bundling)
            </h4>
            <p className="bs-text-secondary text-[11px]">
              CP-SAT co-schedules compatible tasks in one shared block, cutting closures by 44% and returning 120 minutes on TPJ corridors.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Real vs Synthetic Data Transparency */}
      <div className="bs-surface-subtle rounded-xl p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold bs-text-primary flex items-center gap-2 border-b border-[var(--bs-border-subtle)] pb-2">
          <Database className="w-4 h-4 text-[var(--bs-accent-snt)]" aria-hidden="true" />
          2. What Is Real vs. Synthetic Data — Full Transparency
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            {
              label: 'Train Time Table',
              type: 'real_public',
              tone: 'S&T',
              note: '186,124 official stops · data.gov.in · Ministry of Railways',
            },
            {
              label: 'Maintenance Windows',
              type: 'real_derived',
              tone: 'Engineering',
              note: '3 TPJ corridors derived from timetable headway gaps',
            },
            {
              label: 'Work Order Backlog',
              type: 'synthetic_standardized',
              tone: 'TRD',
              note: 'IRPWM & SEM railway manuals + live portal entries',
            },
            {
              label: 'ML Priority Model',
              type: 'synthetic_trained',
              tone: 'info',
              note: 'RandomForest on 1,200 records — R²=0.990, MAE=0.223',
            },
          ].map((d) => (
            <div key={d.label} className="bs-surface rounded-xl p-3.5 flex items-start justify-between gap-2">
              <div>
                <span className="font-bold bs-text-primary block">{d.label}</span>
                <span className="text-[11px] bs-text-muted">{d.note}</span>
              </div>
              <Badge tone={d.tone}>{d.type}</Badge>
            </div>
          ))}
        </div>
      </div>

      {/* 3. ML vs CP-SAT */}
      <div className="bs-surface-subtle rounded-xl p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold bs-text-primary flex items-center gap-2 border-b border-[var(--bs-border-subtle)] pb-2">
          <Cpu className="w-4 h-4 text-[var(--bs-accent-eng)]" aria-hidden="true" />
          3. ML vs. CP-SAT — Exact Role Division
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bs-surface rounded-xl p-3.5 space-y-1">
            <h4 className="font-bold bs-text-primary flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--bs-accent-eng)]" aria-hidden="true" />
              RandomForest ML
            </h4>
            <p className="text-[11px] bs-text-secondary">
              Ranks tasks by urgency (criticality + days overdue) and feeds score term <code className="font-mono">w2</code> into CP-SAT. Does not schedule; only prioritizes.
            </p>
          </div>
          <div className="bs-surface rounded-xl p-3.5 space-y-1">
            <h4 className="font-bold bs-text-primary flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[var(--bs-accent-snt)]" aria-hidden="true" />
              OR-Tools CP-SAT
            </h4>
            <p className="text-[11px] bs-text-secondary">
              Enforces hard constraints (TRD NoOverlap, window bounds, mandatory criticality ≥ 4). Deterministic and auditable explanations.
            </p>
          </div>
        </div>
        <div className="bs-surface rounded-lg p-3 font-mono text-[11px] bs-text-primary overflow-x-auto">
          Maximize: +10·Σ(bundling) + 5·Σ(priority·x_i) − 3·Σ(distinct_blocks) − 8·Σ(overdue_delays)
        </div>
      </div>

      {/* 4. Human Controller Sign-Off */}
      <div className="bs-surface-subtle rounded-xl p-4 sm:p-5 space-y-2.5">
        <h3 className="text-sm font-bold bs-text-primary flex items-center gap-2 border-b border-[var(--bs-border-subtle)] pb-2">
          <UserCheck className="w-4 h-4 text-[var(--bs-accent-snt)]" aria-hidden="true" />
          4. Human Controller Sign-Off &amp; Security Posture
        </h3>
        <div
          style={{
            backgroundColor: 'var(--bs-accent-trd-soft)',
            borderColor: 'var(--bs-accent-trd-border)',
            color: 'var(--bs-accent-trd-ink)',
          }}
          className="p-3.5 rounded-xl border text-[11px] leading-relaxed"
        >
          <strong>BlockSync is a decision support tool — not an autonomous dispatcher.</strong> Every block allocation requires review and sign-off by the Chief Train Controller (TPJ) before track possession begins. Authentication is demo-grade. The login issues signed tokens, but the write endpoints do not currently enforce them.
        </div>
      </div>

      {/* 5. Operational Scope */}
      <div className="bs-surface-subtle rounded-xl p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold bs-text-primary flex items-center gap-2 border-b border-[var(--bs-border-subtle)] pb-2">
          <AlertCircle className="w-4 h-4 text-[var(--bs-danger)]" aria-hidden="true" />
          5. Division Scope &amp; Operational Boundaries
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { title: 'Rolling 7-Day Planning Horizon', text: '7-day rolling window with 21 maintenance slots.' },
            { title: 'Static Timetable Shadow Analysis', text: 'Slots derived from published data.gov.in timetables; no live locomotive GPS feed.' },
            { title: 'Tiruchirappalli Division Scope', text: 'Calibrated for TPJ–SRGM, TPJ–GOC, and TPJ–KRR corridors.' },
            { title: 'Automated Verification', text: 'Covered by 23 automated pytest test cases (optimizer, API, security, snapshot drift).' },
          ].map((item) => (
            <div key={item.title} className="bs-surface rounded-xl p-3.5">
              <span className="font-bold bs-text-primary block">{item.title}</span>
              <p className="text-[11px] bs-text-muted mt-1">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AboutView() {
  return (
    <Card className="p-5 space-y-4 bs-animate-enter">
      <div className="flex items-center gap-3 pb-3 border-b border-[var(--bs-border-subtle)]">
        <div
          style={{ backgroundColor: 'var(--bs-header-bg)', color: '#FFFFFF' }}
          className="p-2.5 rounded-lg"
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base font-bold bs-text-primary">About This Project — Technical Architecture &amp; Blueprint</h2>
          <p className="text-xs bs-text-muted">BlockSync · Southern Railway Tiruchirappalli Division (TPJ)</p>
        </div>
      </div>

      <AboutSections />
    </Card>
  );
}
