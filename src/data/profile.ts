/**
 * Everything personal lives here (source: CV). Edit freely — the UI reads only from this file.
 * Links left as '' are hidden from the site.
 */
export const profile = {
  name: 'Nguyen Xuan Phuong',
  displayName: ['NGUYEN', 'XUAN PHUONG'],
  alias: 'IVY',
  role: 'Software Engineer / AI Developer',
  location: 'Taoyuan, Taiwan',
  origin: 'Da Lat, Vietnam',
  bio: 'Informatics student at Yuan Ze University on a Taiwan MOE Scholarship. I build practical software — from web apps that recognise ingredients with computer vision to tools that make algorithms easier to understand — and I like competitive programming, robotics and chess.',
  background:
    'Grew up in Da Lat, Vietnam, where I studied Information Technology at Thang Long High School for the Gifted. Moved to Taoyuan, Taiwan in 2025 for university.',
  interests: ['Computer vision & object detection', 'Software engineering', 'Web development', 'Competitive programming', 'Robotics', 'Chess'],
  languages: [
    { name: 'English', level: 'IELTS 8.5' },
    { name: 'Vietnamese', level: 'Native' },
    { name: 'Mandarin', level: 'Basic' },
  ],
  education: [
    {
      school: 'Yuan Ze University',
      place: 'Taoyuan, Taiwan',
      period: '2025 — now',
      detail: "International Bachelor's Program in Informatics",
      notes: ['Taiwan MOE Scholarship recipient', 'GPA 4.0 / 4.0 (freshman year)', 'Top 2 / 60 in major (freshman, 2nd semester)'],
    },
    {
      school: 'Thang Long High School for the Gifted',
      place: 'Da Lat, Vietnam',
      period: '2022 — 2025',
      detail: 'Information Technology specialization',
      notes: ['GPA 9.6 / 10', 'Most Outstanding Student — grades 10, 11 and 12'],
    },
  ],
};

export type Channel = { id: string; label: string; handle: string; href: string };

export const contact = {
  email: 'nxphuong.uni@gmail.com',
  channels: [
    { id: 'github', label: 'GitHub', handle: 'not-an-available-username', href: 'https://github.com/not-an-available-username' },
    { id: 'linkedin', label: 'LinkedIn', handle: '', href: '' },
  ] as Channel[],
};
