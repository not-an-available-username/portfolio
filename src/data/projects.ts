import type { Accent } from './skills';

export type Media = { type: 'image' | 'video'; src: string; alt: string; optional?: boolean };

export type Project = {
  id: string;
  code: string;
  name: string;
  year: string;
  summary: string;
  description: string;
  highlights: string[];
  tech: string[];
  role: string;
  /**
   * Real project media in /public/projects (screenshots of the live project, recordings, certificates).
   * `optional` items are shown only once the file exists — drop it in and it appears.
   */
  media: Media[];
  /** Built-in animated illustration for projects without real media (never presented as a photo). */
  animation?: 'robot';
  /** Leave '' to hide the button. */
  github: string;
  demo: string;
  accent: Accent;
};

/** Add an object here to add a project — the archive adapts automatically. */
export const projects: Project[] = [
  {
    id: 'cookerycook',
    code: '01',
    name: 'CookeryCook',
    year: '2025',
    summary: 'Point a camera at your ingredients, get a recipe.',
    description: 'A web application that recognizes food ingredients from images using computer vision and recommends recipes.',
    highlights: [
      'Started with an image classifier, then moved to YOLOv8 object detection for multiple ingredients at once',
      'Collected, cleaned and annotated a custom dataset in YOLO format',
      'Improved accuracy through dataset refinement and error analysis',
      'Integrated the model into a web interface for real-time prediction',
    ],
    tech: ['Python', 'YOLOv8', 'JavaScript'],
    role: 'Project Leader',
    media: [
      { type: 'image', src: import.meta.env.BASE_URL + 'projects/cookerycook-1.webp', alt: 'CookeryCook start screen' },
      { type: 'image', src: import.meta.env.BASE_URL + 'projects/cookerycook-2.webp', alt: 'CookeryCook fridge with ingredients added' },
    ],
    github: 'https://github.com/not-an-available-username/CookeryCook',
    demo: 'https://not-an-available-username.github.io/CookeryCook/',
    accent: 'cyan',
  },
  {
    id: 'algolens',
    code: '02',
    name: 'AlgoLens',
    year: '',
    summary: 'Algorithms, made visible.',
    description:
      'An interactive educational platform that visualizes algorithms and helps students understand their execution through step-by-step animations.',
    highlights: [],
    tech: ['React', 'TypeScript', 'Vite'],
    role: 'Developer',
    media: [
      { type: 'image', src: import.meta.env.BASE_URL + 'projects/algolens-1.webp', alt: 'AlgoLens home screen' },
      { type: 'image', src: import.meta.env.BASE_URL + 'projects/algolens-3.webp', alt: 'AlgoLens running Bubble Sort step by step' },
      { type: 'image', src: import.meta.env.BASE_URL + 'projects/algolens-2.webp', alt: 'AlgoLens algorithm library' },
    ],
    github: '',
    demo: 'https://not-an-available-username.github.io/algolens/',
    accent: 'yellow',
  },
  {
    id: 'robot',
    code: '03',
    name: 'CTL2 Robot',
    year: '2024',
    summary: 'Autonomous competition robot — national Top 16.',
    description: 'A competition robot for autonomous task execution, built for the Vietnam Open Robotics Challenge.',
    highlights: [
      'Programmed movement and control logic for precise navigation',
      'Designed mechanical parts with 3D modelling software',
      'Coordinated hardware–software integration under competition constraints',
      'Reached Top 16 nationally',
    ],
    tech: ['Robotics', 'Control logic', '3D modelling'],
    role: 'Team Leader',
    media: [],
    animation: 'robot',
    github: '',
    demo: '',
    accent: 'red',
  },
  {
    id: 'foods',
    code: '04',
    name: 'Central Vietnam Foods',
    year: '',
    summary: 'Recognising local dishes of Central Vietnam with AI.',
    description:
      'A team project from SEAS (Summer in Engineering and Applied Sciences) on local cultural preservation: a website that recognizes local Central Vietnam foods, powered by a CLIP model trained on our own images and served through a Gradio web interface.',
    highlights: [
      'Main coder on the team, responsible for both AI training and UI/UX design',
      'Trained a CLIP model on images of local Central Vietnam dishes',
      'Built and styled the Gradio web interface with HTML and CSS',
      'The team has not made the final website public yet, so there is no live link',
    ],
    tech: ['Python', 'CLIP', 'Gradio', 'HTML', 'CSS'],
    role: 'Main Coder · AI & UI/UX',
    media: [
      { type: 'image', src: import.meta.env.BASE_URL + 'projects/foods-1.png', alt: 'Central Vietnam Foods search interface', optional: true },
      { type: 'image', src: import.meta.env.BASE_URL + 'projects/seas-certificate.jpg', alt: 'SEAS certificate — Solutions for Local Cultural Preservation', optional: true },
    ],
    github: '',
    demo: '',
    accent: 'yellow',
  },
  {
    id: 'career',
    code: '05',
    name: 'Career Path Simulator',
    year: '',
    summary: 'An interactive, video-based journey through career choices.',
    description:
      'A solo project: an interactive career path simulator built in Stornaway, with visuals designed in Canva. Viewers move through a branching video simulation and explore different career choices, like playing an interactive video game.',
    highlights: [
      'Designed the branching story structure and decision logic',
      'Created all visuals in Canva',
      'Focused on interactive design and creative storytelling',
    ],
    tech: ['Stornaway', 'Canva', 'Interactive design'],
    role: 'Solo project',
    media: [
      { type: 'image', src: import.meta.env.BASE_URL + 'projects/career-1.webp', alt: 'Career Path Simulator title screen' },
      { type: 'image', src: import.meta.env.BASE_URL + 'projects/career-2.webp', alt: 'Career Path Simulator opening scene' },
    ],
    github: '',
    demo: 'https://player.stornaway.io/watch/b578e9a5',
    accent: 'pink',
  },
  {
    id: 'colosseum',
    code: '06',
    name: 'Colosseum Presentation',
    year: '',
    summary: 'My first university presentation, designed slide by slide.',
    description:
      'A solo PowerPoint presentation on the Colosseum for my European History class, and my first presentation at university. I designed every slide myself, combining dynamic animations, engaging layouts and techno-inspired effects to explain the topic clearly.',
    highlights: [
      'Designed and animated every slide',
      'Balanced visual impact with clear, educational content',
    ],
    tech: ['PowerPoint', 'Motion design', 'Visual design'],
    role: 'Solo project',
    media: [{ type: 'video', src: import.meta.env.BASE_URL + 'projects/colosseum.mp4', alt: 'Colosseum presentation recording' }],
    github: '',
    demo: '',
    accent: 'cyan',
  },
];
