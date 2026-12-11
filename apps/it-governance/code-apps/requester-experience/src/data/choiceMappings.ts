// Keep unusual Dataverse option sets explicit rather than sharing generic Yes/No values.
export const governanceTeamsPresentChoices = {
  yes: 216640000,
  no: 216640001
} as const;

export const requestTypeChoices = {
  new: 971270000,
  change: 971270001,
  recompete: 971270002,
  shutdown: 100000001,
  other: 100000002
} as const;

export const additionalContactComponents = [
  [971270000, 'Center for Clinical Standards and Quality (CCSQ)'],
  [
    971270001,
    'Center for Consumer Information and Insurance Oversight (CCIIO)'
  ],
  [971270002, 'Center for Medicare (CM)'],
  [971270003, 'Center for Medicaid and CHIP Services (CMCS)'],
  [971270004, 'Center for Medicare and Medicaid Innovation (CMMI)'],
  [971270005, 'Office of Financial Management (OFM)'],
  [971270006, 'Office of Information Technology (OIT)'],
  [971270007, 'Office of Legislation (OL)'],
  [971270008, 'Center for Program Integrity (CPI)'],
  [971270009, 'CMS Wide'],
  [971270010, 'Emergency Preparedness and Response Operations (EPRO)'],
  [971270011, 'Federal Coordinated Health Care Office'],
  [971270012, 'Office of Acquisition and Grants Management (OAGM)'],
  [971270013, 'Office of Healthcare Experience and Interoperability'],
  [971270014, 'Office of Communications (OC)'],
  [971270015, 'Office of Enterprise Data and Analytics (OEDA)'],
  [971270016, 'Office of Equal Opportunity and Civil Rights'],
  [971270017, 'Office of Human Capital'],
  [971270018, 'Office of Minority Health (OMH)'],
  [971270019, 'Office of Program Operations and Local Engagement (OPOLE)'],
  [
    971270020,
    'Office of Security, Facilities, and Logistics Operations (OSFLO)'
  ],
  [971270021, 'Office of Strategic Operations and Regulatory Affairs (OSORA)'],
  [971270022, 'Office of Strategy, Performance, and Results (OSPR)'],
  [971270023, 'Office of the Actuary (OACT)'],
  [971270024, 'Office of the Administrator'],
  [971270025, 'Offices of Hearings and Inquiries'],
  [971270026, 'Other'],
  [971270027, 'Consortium for Medicaid and Children’s Health'],
  [971270028, 'Consortium for Medicare Health Plans Operations'],
  [971270029, 'Office of Burden Reduction and Health Informatics'],
  [971270030, 'Office of Support Services and Operations'],
  [216640001, 'None Specified']
] as const;

export const additionalContactRoles = [
  [100000000, 'Business Owner'],
  [100000001, 'Product Owner'],
  [100000002, 'System Owner'],
  [100000003, 'System Maintainer'],
  [100000004, 'Contracting Officer’s Representative (COR)'],
  [100000005, 'Cloud Navigator'],
  [100000006, 'Information System Security Advisor (ISSO)'],
  [100000007, 'Privacy Advisor'],
  [100000008, 'Cyber Risk Advisor (CRA)'],
  [100000009, 'Other'],
  [971270001, 'Project Manager'],
  [971270002, 'Product Manager'],
  [971270003, 'Subject Matter Expert'],
  [216640001, 'None Specified']
] as const;
