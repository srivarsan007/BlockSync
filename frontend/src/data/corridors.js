// Corridor & Domain Reference Constants for Tiruchirappalli Division (TPJ)

export const SECTION_MAP = {
  A: {
    code: 'A',
    name: 'Tiruchirappalli Jn – Srirangam',
    short: 'TPJ – SRGM',
    full: 'Section A: Tiruchirappalli Jn – Srirangam (TPJ – SRGM)',
    trackType: 'Double Line · 25kV AC',
    stopsAnalyzed: 174,
  },
  B: {
    code: 'B',
    name: 'Tiruchirappalli Jn – Golden Rock',
    short: 'TPJ – GOC',
    full: 'Section B: Tiruchirappalli Jn – Golden Rock (TPJ – GOC)',
    trackType: 'Double Line · 25kV AC',
    stopsAnalyzed: 183,
  },
  C: {
    code: 'C',
    name: 'Tiruchirappalli Jn – Karur Jn',
    short: 'TPJ – KRR',
    full: 'Section C: Tiruchirappalli Jn – Karur Jn (TPJ – KRR)',
    trackType: 'Single Line · 25kV AC',
    stopsAnalyzed: 214,
  },
};

export function getSectionName(secId) {
  return SECTION_MAP[secId]?.name || `Section ${secId}`;
}

export function getSectionShort(secId) {
  return SECTION_MAP[secId]?.short || `Sec ${secId}`;
}

export function getSectionFull(secId) {
  return SECTION_MAP[secId]?.full || `Section ${secId}`;
}

export function formatMinutes(min) {
  const normalized = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const SEEDED_LOGINS = [
  {
    username: 'coordinator_desk',
    role: 'coordinator',
    label: 'Chief Coordinator Desk',
    dept: 'Central Traffic Control',
    accentVar: '--bs-header-bg',
  },
  {
    username: 'engineering_desk',
    role: 'Engineering',
    label: 'Civil Engineering Desk',
    dept: 'Track & Works',
    accentVar: '--bs-accent-eng',
  },
  {
    username: 'snt_desk',
    role: 'S&T',
    label: 'Signal & Telecom Desk',
    dept: 'Interlocking & Points',
    accentVar: '--bs-accent-snt',
  },
  {
    username: 'trd_desk',
    role: 'TRD',
    label: 'Traction Distribution Desk',
    dept: 'OHE & Power Isolation',
    accentVar: '--bs-accent-trd',
  },
];

export const HORIZON_DAYS = [
  { idx: 0, label: 'Day 1', date: 'Tue 01 Sep', secA: 'E1, S1, E2, E5, S5 (Bundled) + T1 (Isolated)', secB: 'Clear for Traffic', secC: 'Clear for Traffic', status: '5 Tasks Scheduled (1 Bundle + 1 TRD)' },
  { idx: 1, label: 'Day 2', date: 'Wed 02 Sep', secA: 'T0 (Deferred from Day 1, 120m)', secB: 'S2, E3, S4, E6 (Bundled Block)', secC: 'Clear for Traffic', status: '5 Tasks Scheduled (1 Bundle + 1 Deferral)' },
  { idx: 2, label: 'Day 3', date: 'Thu 03 Sep', secA: 'T3 (TRD 80m)', secB: 'T2 (TRD 35m)', secC: 'Clear for Traffic', status: '2 TRD Power Isolation Blocks' },
  { idx: 3, label: 'Day 4', date: 'Fri 04 Sep', secA: 'Clear for Traffic', secB: 'Clear for Traffic', secC: 'E4, S3, E7 (Bundled Block, 60m)', status: '3 Tasks Bundled (1 Block)' },
  { idx: 4, label: 'Day 5', date: 'Sat 05 Sep', secA: 'Clear for Traffic', secB: 'Clear for Traffic', secC: 'T4 (TRD 90m)', status: '1 TRD Power Block' },
  { idx: 5, label: 'Day 6', date: 'Sun 06 Sep', secA: '06:00–10:00 Open', secB: '08:00–12:00 Open', secC: '10:00–14:00 Open', status: 'Available Track Capacity' },
  { idx: 6, label: 'Day 7', date: 'Mon 07 Sep', secA: '06:00–10:00 Open', secB: '08:00–12:00 Open', secC: '10:00–14:00 Open', status: 'Available Track Capacity' },
];

export const FALLBACK_PROVENANCE = {
  status: 'healthy',
  division: 'Southern Railway · Tiruchirappalli Division (TPJ)',
  datasets: {
    indian_railways_timetable: {
      source: 'real_public',
      source_name: 'Indian Railways Train Time Table',
      publisher: 'Ministry of Railways via data.gov.in (Open Government Data Platform India)',
      file_path: 'data/indian_railways_timetable_official.csv',
      record_count: 186124,
      last_updated: '2026-09-17',
      status: 'active',
      description: 'Comprehensive scheduled stop-by-stop timetable across Indian Railways network.',
      station_coverage: { TPJ: 147, SRGM: 27, GOC: 36, KRR: 67 },
    },
    maintenance_windows: {
      source: 'real_public_derived',
      source_name: 'Derived Maintenance Windows (TPJ Division)',
      methodology: 'Timetable gap analysis between scheduled passenger/express trains on TPJ corridors',
      file_path: 'data/maintenance_windows.csv',
      record_count: 3,
      last_updated: '2026-09-17',
      status: 'active',
      description: 'Real track availability windows derived from data.gov.in train scheduling intervals.',
    },
    maintenance_tasks: {
      source: 'synthetic_standardized',
      source_name: 'Standard Track, S&T & TRD Maintenance Requests',
      methodology: 'Formulated based on Indian Railways Permanent Way Manual (IRPWM) and Signal Engineering Manual (SEM) frequencies',
      file_path: 'data/sample_dataset.csv',
      record_count: 9,
      last_updated: '2026-09-17',
      status: 'active',
      description: 'Standard departmental task backlog with dynamic user submissions via Requester Portal.',
      user_imported_count: 0,
    },
    ml_priority_model: {
      source: 'synthetic_trained',
      source_name: 'Scikit-Learn RandomForest Priority Model',
      methodology: '80/20 train/test validation on documented safety & delay escalation formula',
      record_count: 1200,
      last_updated: '2026-09-17',
      status: 'active',
      metrics: { r2_score: 0.9902, mae: 0.2232, mse: 0.0816, train_samples: 960, test_samples: 240 },
      feature_importances: { criticality: 0.6627, days_overdue: 0.3337, duration_minutes: 0.0035, dept_risk: 0.0001 },
    },
  },
  corridor_analysis: {
    A: { name: 'Tiruchirappalli Jn – Srirangam', stations: ['TPJ', 'SRGM'], scheduled_stops_analyzed: 174, assigned_maintenance_window: { id: 'W-A-morning', start_time: '06:00', end_time: '10:00', duration_hours: 4.0 } },
    B: { name: 'Tiruchirappalli Jn – Golden Rock', stations: ['TPJ', 'GOC'], scheduled_stops_analyzed: 183, assigned_maintenance_window: { id: 'W-B-morning', start_time: '08:00', end_time: '12:00', duration_hours: 4.0 } },
    C: { name: 'Tiruchirappalli Jn – Karur Jn', stations: ['TPJ', 'KRR'], scheduled_stops_analyzed: 214, assigned_maintenance_window: { id: 'W-C-morning', start_time: '10:00', end_time: '14:00', duration_hours: 4.0 } },
  },
};
