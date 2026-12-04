export const primaryNavigationGroups = [
  ['Command Center', [
    ['Ask AI', 'AI Sparkles'],
    ['Revenue Performance', 'Chart - Pie Chart'],
    ['Claim Review', 'Claim review'],
    ['Denial Analysis', 'Denial Management'],
    ['Denial Management', 'Denial Other'],
    ['Contractual Monitoring', 'Trend Up and Down'],
    ['My Favorites', 'Heart'],
  ]],
  ['Patient Access', [
    ['Patients', 'People'],
    ['Workers’ Comp Inbox', 'Mail'],
  ]],
  ['Authorization', [
    ['In Progress', 'Progress 1/4'],
    ['Finalized', 'Progress Done'],
  ]],
  ['Clinical', [
    ['Charge Capture', 'Charge Capture'],
  ]],
  ['Claims', [
    ['Static Data', 'Workflow'],
    ['Coding Review', 'Coding'],
    ['Claim Review', 'Claim review'],
    ['Paper Claims', 'Script List'],
    ['CH Rejection', 'Clearinghouse'],
    ['ERA Exception', 'Exception'],
    ['No Response', 'EOB posting'],
    ['EOB Reconciliation', 'Reconciliation'],
    ['Denial', 'Denial'],
    ['Denial Management', 'Denial Other'],
    ['All Claims', 'All Claims'],
  ]],
  ['Advanced Action', [
    ['Advanced Action', 'Advance Action'],
    ['AA - Admin', 'Admin'],
  ]],
  ['Paper Correspondent', [
    ['Files', 'File'],
  ]],
  ['Operations', [
    ['Billing Record', 'Record'],
    ['AI Caller', 'Call'],
    ['Suspended Stmt', 'Pause'],
    ['Patient Stmt', 'Patient Statement'],
  ]],
  ['Reports', [
    ['Claims', 'Claim'],
    ['Payer Payments', 'Insurance'],
    ['Denial', 'Denial Management'],
    ['Write-off', 'Write Off'],
    ['Patient Balance', 'User'],
    ['Provider Productivity', 'Stethoscope'],
    ['Billing Record', 'Record'],
  ]],
  ['Internal', [
    ['Onboarding', 'Onboarding'],
    ['Claim Tracker', 'File Secure'],
    ['Internal Review', 'Internal Review'],
  ]],
  ['Copilot & Agents', [
    ['Policy Search', 'Search Text'],
    ['Policy Watch', 'Surveillence'],
    ['Charge Verifier', 'Verify'],
    ['Denial Agent', 'Appeal Letter'],
    ['E/M Billable', 'E/M Billable'],
    ['LCD Checker', 'Check Code'],
  ]],
  ['Agentic Automations', [
    ['Automation', 'Automation'],
  ]],
].map(([title, items]) => ({
  title,
  items: items.map(([label, glyph]) => ({ label, glyph })),
}));
