import type { ScreenId } from '../lib/system';

/** What Ivy says when you hover (or tap) her — one pool per page. Edit lines here. */
export const DIALOGUE: Partial<Record<ScreenId, string[]>> = {
  home: ['Hey, welcome. Take a look around.', "It's nice to meet you.", 'Glad you made it here.'],
  profile: ["Here's a little more about me.", "I'm always curious about how things work.", "From Da Lat to Taiwan, it's been quite a journey."],
  skills: ["Technology is fascinating, isn't it?", "There's always room to improve.", 'These are some of the tools I work with.'],
  projects: ["Here's what I've been building.", 'I love seeing an idea come to life.', 'Each project taught me something new.'],
  experience: ['A few milestones along the way.', 'Each opportunity has shaped the way I think.', 'The journey is just as important as the destination.'],
  contact: ["I'd love to hear from you.", 'Always happy to connect.', 'Hope to hear from you soon.'],
  resume: ['I have a feeling the best is yet to come.', "I wonder what we'll end up building together.", 'I wonder where the next opportunity will take me.'],
};
