export const denialTeams = ['Billing Review', 'Appeals', 'Payer Follow-up'];

const denialKinds = [
  ['Medical records', 'Appeal letter', 'medical-records-appeal-letter', 'Ready for submission', 'half'],
  ['Missing information', 'Pending', 'resolution-pending', 'Missing information', 'denied'],
  ['Bundling', 'Corrected claim', 'bundling-corrected-claim', 'Ready for submission', 'half'],
  ['Medical records', 'Appeal letter', 'medical-records-appeal-letter', 'Pending payer response', 'threeQuarters'],
  ['Missing information', 'Pending', 'resolution-pending', 'Preparing appeal', 'quarter'],
  ['Bundling', 'Corrected claim', 'bundling-corrected-claim', 'Submitted', 'done'],
];

export const denialClaims = Array.from({ length: 18 }, (_, index) => {
  const [reason, resolution, template, state, tone] = denialKinds[index % denialKinds.length];
  const charge = 620 + (index * 370) % 4900;
  return {
    id: 'ENC-' + (10482 + index), patient: 'Sample Patient ' + String.fromCharCode(65 + index),
    ehr: 'EHR-' + (1001 + index), account: 'BA-' + (1001 + index), member: 'MEM-' + (2001 + index),
    date: '2025-02-' + String(index + 1).padStart(2, '0'),
    payer: ['Medicare', 'UMR', 'Blue Shield', 'Aetna'][index % 4], order: index % 3 ? 'Primary' : 'Secondary',
    provider: 'Sample Provider ' + String.fromCharCode(65 + index % 4), charge, denied: index % 2 ? charge / 2 : charge,
    team: denialTeams[index % denialTeams.length], reason, resolution, template, state, tone,
  };
});

export function denialClaim(id, template) {
  return denialClaims.find((row) => row.id === id && row.template === template)
    || denialClaims.find((row) => row.template === template);
}
