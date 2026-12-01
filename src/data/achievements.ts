/** Headline records shown large. Source: CV. */
export const highlights = [
  { value: '11', unit: '/ 2377', label: 'Collegiate Programming Examination, Taiwan', note: 'Top ~0.4% nationwide · 2026' },
  { value: '1570', unit: 'SAT', label: 'Reading & Writing 800 · Math 770', note: '2025' },
  { value: '8.5', unit: 'IELTS', label: 'Listening 9 · Reading 9 · Writing 8 · Speaking 7.5', note: '2024' },
  { value: '4.0', unit: 'GPA', label: 'Yuan Ze University, freshman year', note: 'MOE Scholarship' },
];

export type Record = { title: string; detail: string; kind: 'award' | 'scholarship' | 'cert' | 'activity' };

/** Timeline, newest first. Add entries here. */
export const timeline: { year: string; items: Record[] }[] = [
  {
    year: '2026',
    items: [
      { title: 'Finalist — National College Programming Contest (NCPC)', detail: 'Taiwan', kind: 'award' },
      { title: 'Collegiate Programming Examination — 11 / 2377', detail: 'Solved 5 / 7 problems under timed conditions', kind: 'cert' },
      { title: 'Top 2 / 60 in major', detail: 'IBPI GPA ranking, freshman 2nd semester (Top 5 / 60 in 1st semester)', kind: 'award' },
    ],
  },
  {
    year: '2025',
    items: [
      { title: 'Taiwan Ministry of Education Scholarship', detail: 'Yuan Ze University', kind: 'scholarship' },
      { title: 'Consolation Prize, English', detail: 'National Excellent Student Competition, Vietnam', kind: 'award' },
      { title: 'SAT 1570', detail: 'Reading & Writing 800 · Math 770', kind: 'cert' },
      { title: 'Project Leader — CookeryCook', detail: 'Ingredient recognition web app', kind: 'activity' },
    ],
  },
  {
    year: '2024',
    items: [
      { title: 'Top 16 nationally — Vietnam Open Robotics Challenge', detail: 'Team Leader, CTL2', kind: 'award' },
      { title: 'Second Prize, Informatics', detail: 'Central Highlands Informatics Olympiad', kind: 'award' },
      { title: 'Silver Medal, Informatics', detail: 'Traditional 30th April Olympiad', kind: 'award' },
      { title: 'Second Prize, Informatics', detail: 'Provincial Excellent Student Competition', kind: 'award' },
      { title: 'First Prize', detail: 'Microsoft Office Specialist World Championship, provincial level', kind: 'award' },
      { title: 'Consolation Prize, C1 Sector', detail: 'Youth Informatics Contest of Lam Dong Province', kind: 'award' },
      { title: 'IELTS Academic 8.5', detail: 'L 9 · R 9 · W 8 · S 7.5', kind: 'cert' },
      { title: 'Chess medals', detail: 'Silver (blitz), Bronze (rapid), Bronze (Phu Dong) — Lam Dong Province', kind: 'activity' },
    ],
  },
  {
    year: '2023',
    items: [
      { title: 'Honorable Mention', detail: 'ICPC Vietnam Northern Provincial Programming Contest', kind: 'award' },
      { title: 'Second Prize', detail: 'Microsoft Office Specialist World Championship, regional level', kind: 'award' },
      { title: 'Third Prize, Informatics', detail: 'Provincial Excellent Student Competition', kind: 'award' },
    ],
  },
];
