export const claimColumns = {
  id: 'Claim ID',
  date: 'Service date',
  payer: 'Payer',
  cpt: 'CPT',
  expected: 'Expected payment',
  paid: 'Payment received',
  shortfall: 'Shortfall',
  reason: 'Reason',
  assignee: 'Assignee',
  status: 'Status',
};

export const claimStatuses = ['New', 'Needs review', 'Assigned', 'Appeal drafted', 'Closed'];
export const assignees = ['Billing review', 'Payer follow-up', 'Appeals team'];

export const claimFixtures = [
  { id: 'CLM-10482', payer: 'Aetna', cpt: '99213', expected: 240, paid: 145, status: 'New', date: '2025-02-01', reason: 'Payment below expected amount' },
  { id: 'CLM-10473', payer: 'Blue Shield', cpt: '97110', expected: 380, paid: 234, status: 'Needs review', date: '2025-02-04', reason: 'Modifier requires review' },
  { id: 'CLM-10465', payer: 'Medicare', cpt: '93000', expected: 290, paid: 0, status: 'New', date: '2025-02-06', reason: 'Missing subscriber information' },
  { id: 'CLM-10448', payer: 'Blue Shield', cpt: '99214', expected: 430, paid: 232, status: 'Assigned', date: '2025-02-08', reason: 'Payment below expected amount', assignee: 'Billing review' },
  { id: 'CLM-10421', payer: 'Aetna', cpt: '97530', expected: 180, paid: 0, status: 'New', date: '2025-02-09', reason: 'Payer could not verify coverage' },
  { id: 'CLM-10396', payer: 'Medicare', cpt: '36415', expected: 110, paid: 110, status: 'Closed', date: '2025-02-12', reason: 'Payment reconciled' },
];

export const claimSets = {
  clearinghouse: ['CLM-10465', 'CLM-10448', 'CLM-10421', 'CLM-10396'],
  underpayments: ['CLM-10482', 'CLM-10473', 'CLM-10465', 'CLM-10448', 'CLM-10396'],
};

export const monthlyDenials = [
  ['Jan', 64], ['Feb', 86], ['Mar', 92], ['Apr', 54], ['May', 88], ['Jun', 58],
];

export const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
