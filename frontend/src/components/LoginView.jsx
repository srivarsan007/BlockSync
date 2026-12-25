import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Building2,
  Layers,
  Lock,
  Moon,
  RefreshCw,
  Sun,
  UserCheck,
} from 'lucide-react';
import { SEEDED_LOGINS } from '../data/corridors';
import { Badge, Button, Card } from './ui/Primitives';
import { CorridorLineMotif, RailCorridorEmblem } from './ui/RailIcons';

export default function LoginView({
  theme,
  onToggleTheme,
  isBackendConnected,
  loginForm,
  setLoginForm,
  loginError,
  loginLoading,
  onLogin,
  onSelectDesk,
  onOpenAbout,
}) {
  return (
    <div className="min-h-screen flex flex-col justify-between" style={{ backgroundColor: 'var(--bs-canvas)', color: 'var(--bs-ink-primary)' }}>
      <header
        style={{ backgroundColor: 'var(--bs-header-bg)', borderColor: 'var(--bs-header-border)', color: 'var(--bs-header-ink)' }}
        className="relative border-b-2 px-4 sm:px-6 py-4 overflow-hidden"
      >
        <CorridorLineMotif enabled />
        <div className="relative z-10 max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg border border-white/20 bg-white/10">
              <RailCorridorEmblem className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold tracking-wide text-white">
                INDIAN RAILWAYS · SOUTHERN RAILWAY
              </h1>
              <p className="text-xs text-slate-200">
                Tiruchirappalli Division (TPJ) · Joint Maintenance Block Optimization System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/25 bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{theme === 'dark' ? 'Daylight' : 'Night Cabin'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAbout}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/25 bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
              <span>About This Project</span>
            </button>
          </div>
        </div>
      </header>

      <main
        className={`flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 flex flex-col ${
          !isBackendConnected ? 'lg:flex-row' : ''
        } gap-8 items-center justify-center bs-animate-enter`}
      >
        {!isBackendConnected && (
          <section className="flex-1 space-y-4 max-w-lg w-full" aria-label="Offline Desk Navigation">
            <Badge tone="Engineering">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              Offline Desk Navigation
            </Badge>
            <h2 className="text-2xl font-bold bs-text-primary leading-tight">
              Maintenance Block Joint Dispatcher
            </h2>

            <div
              role="status"
              style={{
                backgroundColor: 'var(--bs-accent-trd-soft)',
                borderColor: 'var(--bs-accent-trd-border)',
                color: 'var(--bs-accent-trd-ink)',
              }}
              className="p-3 rounded-xl border text-xs font-semibold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Offline demo session. Not authenticated. Nothing is saved.</span>
            </div>

            <Card className="p-4 space-y-2.5">
              <div className="flex items-center justify-between border-b border-[var(--bs-border-subtle)] pb-2">
                <span className="text-xs font-bold bs-text-primary inline-flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-[var(--bs-accent-eng)]" aria-hidden="true" />
                  Coordinator Access (Divisional Control)
                </span>
                <Badge tone="neutral" className="font-mono text-[10px]">
                  Full Authority
                </Badge>
              </div>
              <button
                type="button"
                onClick={() => onSelectDesk(SEEDED_LOGINS[0])}
                style={{
                  backgroundColor: 'var(--bs-surface-subtle)',
                  borderColor: 'var(--bs-border-subtle)',
                  borderLeftWidth: '4px',
                  borderLeftColor: 'var(--bs-header-bg)',
                }}
                className="w-full p-3 text-left rounded-lg border hover:brightness-95 transition flex items-center justify-between gap-2 cursor-pointer"
              >
                <div>
                  <span className="text-xs font-bold bs-text-primary block">Chief Coordinator Desk</span>
                  <span className="text-[11px] bs-text-muted">Central Traffic Control · Master Schedule &amp; Approvals</span>
                </div>
                <Badge tone="Engineering" className="font-mono">
                  Select Desk (Demo)
                </Badge>
              </button>
            </Card>

            <Card className="p-4 space-y-2.5">
              <div className="flex items-center justify-between border-b border-[var(--bs-border-subtle)] pb-2">
                <span className="text-xs font-bold bs-text-primary inline-flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[var(--bs-accent-snt)]" aria-hidden="true" />
                  Department Requester Access (3 Desks)
                </span>
                <Badge tone="Engineering" className="font-mono text-[10px]">
                  Request Submission
                </Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {SEEDED_LOGINS.slice(1).map((acc) => (
                  <button
                    key={acc.username}
                    type="button"
                    onClick={() => onSelectDesk(acc)}
                    style={{
                      backgroundColor: 'var(--bs-surface-subtle)',
                      borderColor: 'var(--bs-border-subtle)',
                      borderLeftWidth: '4px',
                      borderLeftColor: `var(${acc.accentVar})`,
                    }}
                    className="p-2.5 text-left rounded-lg border hover:brightness-95 transition cursor-pointer flex flex-col justify-between gap-1.5"
                  >
                    <div>
                      <span className="text-xs font-bold bs-text-primary block">{acc.label}</span>
                      <span className="text-[11px] bs-text-muted block">{acc.dept}</span>
                    </div>
                    <span className="text-[10px] font-mono bs-text-secondary font-semibold">
                      Select Desk (Demo)
                    </span>
                  </button>
                ))}
              </div>
            </Card>
          </section>
        )}

        <Card className="w-full max-w-md p-6">
          <div className="pb-4 mb-4 border-b border-[var(--bs-border-subtle)] flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold bs-text-primary">Authorized Desk Sign-In</h2>
              <p className="text-xs bs-text-muted">Enter your assigned railway desk credentials</p>
            </div>
            <div className="p-2.5 rounded-lg bs-surface-subtle">
              <Lock className="w-4 h-4 bs-text-primary" aria-hidden="true" />
            </div>
          </div>

          {loginError && (
            <div
              role="alert"
              style={{
                backgroundColor: 'var(--bs-danger-soft)',
                borderColor: 'var(--bs-danger-border)',
                color: 'var(--bs-danger-ink)',
              }}
              className="mb-4 p-3 border-l-4 rounded-lg text-xs flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={onLogin} className="space-y-4">
            <div>
              <label htmlFor="login-username" className="block text-xs font-semibold bs-text-primary mb-1">
                Desk Username
              </label>
              <input
                id="login-username"
                type="text"
                required
                autoComplete="username"
                value={loginForm.username}
                onChange={(e) => setLoginForm((prev) => ({ ...prev, username: e.target.value }))}
                placeholder="e.g. coordinator_desk"
                style={{
                  backgroundColor: 'var(--bs-surface-subtle)',
                  borderColor: 'var(--bs-border-subtle)',
                  color: 'var(--bs-ink-primary)',
                }}
                className="w-full border rounded-lg px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold bs-text-primary mb-1">
                Password (Bcrypt Verified)
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={loginForm.password}
                onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="Enter desk password"
                style={{
                  backgroundColor: 'var(--bs-surface-subtle)',
                  borderColor: 'var(--bs-border-subtle)',
                  color: 'var(--bs-ink-primary)',
                }}
                className="w-full border rounded-lg px-3 py-2 text-xs"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" disabled={loginLoading} className="w-full">
              {loginLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Sign In to Portal</span>
                </>
              )}
            </Button>
          </form>

          <p className="mt-4 pt-3 border-t border-[var(--bs-border-subtle)] text-[11px] bs-text-muted text-center">
            Authentication is demo-grade. The login issues signed tokens, but the write endpoints do not currently enforce them.
          </p>
        </Card>
      </main>

      <footer
        style={{ backgroundColor: 'var(--bs-surface)', borderColor: 'var(--bs-border-subtle)' }}
        className="border-t py-3 px-4 sm:px-6 text-center text-xs bs-text-muted"
      >
        BlockSync Joint Railway Maintenance Block Optimization System · Southern Railway TPJ Division
      </footer>
    </div>
  );
}
