/**
 * Aggregated numbers for the STEM Fest 2026 recap page. Transcribed from the
 * read-only Supabase aggregate export; no personal rows are included.
 */

export const recapHeadline = {
  forms: 804,
  entries: 1196,
  verified: 755,
  schools: 89,
  present: 579,
  brackets: 24,
  bracketsFilled: 24,
  volunteers: 124,
  ambassadors: 196,
  ambassadorSchools: 76,
  referrers: 36,
  referredEntries: 351,
} as const;

export const schoolReach = {
  distinct: 89,
  hostForms: 658,
  visitingForms: 146,
  singleEntrantSchools: 64,
  topThreeShare: 84,
} as const;

export type RecapDailySignup = {
  date: string;
  label: string;
  value: number;
};

/** Daily form submissions from the first open day to the last. */
export const signupSeries: RecapDailySignup[] = [
  { date: '2026-09-21', label: '21 Sep', value: 5 },
  { date: '2026-09-22', label: '22 Sep', value: 13 },
  { date: '2026-09-23', label: '23 Sep', value: 7 },
  { date: '2026-09-24', label: '24 Sep', value: 7 },
  { date: '2026-09-25', label: '25 Sep', value: 11 },
  { date: '2026-09-26', label: '26 Sep', value: 13 },
  { date: '2026-09-27', label: '27 Sep', value: 14 },
  { date: '2026-09-28', label: '28 Sep', value: 25 },
  { date: '2026-09-29', label: '29 Sep', value: 24 },
  { date: '2026-09-30', label: '30 Sep', value: 23 },
  { date: '2026-10-01', label: '1 Oct', value: 13 },
  { date: '2026-10-02', label: '2 Oct', value: 20 },
  { date: '2026-10-03', label: '3 Oct', value: 23 },
  { date: '2026-10-04', label: '4 Oct', value: 85 },
  { date: '2026-10-05', label: '5 Oct', value: 125 },
  { date: '2026-10-06', label: '6 Oct', value: 29 },
  { date: '2026-10-07', label: '7 Oct', value: 13 },
  { date: '2026-10-08', label: '8 Oct', value: 12 },
  { date: '2026-10-09', label: '9 Oct', value: 15 },
  { date: '2026-10-10', label: '10 Oct', value: 23 },
  { date: '2026-10-11', label: '11 Oct', value: 28 },
  { date: '2026-10-12', label: '12 Oct', value: 89 },
  { date: '2026-10-13', label: '13 Oct', value: 174 },
  { date: '2026-10-14', label: '14 Oct', value: 13 },
];

export type RecapBar = {
  label: string;
  value: number;
};

/** Entries per event across olympiads, esports, robotics and displays. */
export const eventEntries: RecapBar[] = [
  { label: 'Mathematics', value: 402 },
  { label: 'General Science', value: 229 },
  { label: 'EA FC 26', value: 167 },
  { label: 'Minecraft Bedwars', value: 114 },
  { label: 'Bio-Chem', value: 101 },
  { label: 'Physics', value: 78 },
  { label: 'Clash Royale', value: 34 },
  { label: 'Project Display', value: 32 },
  { label: 'Computer Science', value: 22 },
  { label: 'Robosoccer', value: 10 },
  { label: 'LFR', value: 7 },
];

export type RecapClassAttendance = {
  label: string;
  marked: number;
  total: number;
  rate: number;
};

/** Desk check-ins by class band, sorted by school year. */
export const classAttendance: RecapClassAttendance[] = [
  { label: 'Class 3', marked: 72, total: 120, rate: 60 },
  { label: 'Class 4', marked: 90, total: 114, rate: 78.9 },
  { label: 'Class 5', marked: 60, total: 94, rate: 63.8 },
  { label: 'Class 6', marked: 97, total: 120, rate: 80.8 },
  { label: 'Class 7', marked: 76, total: 92, rate: 82.6 },
  { label: 'Class 8', marked: 57, total: 76, rate: 75 },
  { label: 'Class 9', marked: 45, total: 62, rate: 72.6 },
  { label: 'Class 10', marked: 26, total: 39, rate: 66.7 },
  { label: 'AS/11', marked: 26, total: 36, rate: 72.2 },
  { label: 'A2/12', marked: 29, total: 50, rate: 58 },
  { label: 'University', marked: 1, total: 1, rate: 100 },
];

export type RecapGenderAttendance = {
  key: 'female' | 'male';
  marked: number;
  total: number;
  rate: number;
};

/** Desk check-ins by gender; one unmarked entrant did not specify. */
export const genderAttendance: RecapGenderAttendance[] = [
  { key: 'female', marked: 241, total: 297, rate: 81.1 },
  { key: 'male', marked: 338, total: 506, rate: 66.8 },
];
