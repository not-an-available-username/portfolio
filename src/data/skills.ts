export type Skill = {
  id: string;
  name: string;
  /** Short, factual explanation. */
  note: string;
  links: string[];
};

export type Accent = 'yellow' | 'cyan' | 'red' | 'pink';

export type SkillGroup = {
  id: string;
  title: string;
  color: Accent;
  skills: Skill[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: 'prog',
    title: 'Programming',
    color: 'yellow',
    skills: [
      { id: 'cpp', name: 'C / C++', note: 'Main language for algorithms and programming contests (CPE, NCPC, ICPC).', links: ['python'] },
      { id: 'python', name: 'Python', note: 'Model training and data work — the CookeryCook detection pipeline.', links: ['yolo', 'pytorch', 'data'] },
      { id: 'jsts', name: 'JavaScript / TypeScript', note: 'Application logic for web interfaces, including AlgoLens.', links: ['react', 'htmlcss'] },
      { id: 'htmlcss', name: 'HTML / CSS', note: 'Layout, styling and animation for the web.', links: ['frontend'] },
    ],
  },
  {
    id: 'ai',
    title: 'AI & Machine Learning',
    color: 'cyan',
    skills: [
      { id: 'cv', name: 'Computer Vision', note: 'Recognising objects in images — used to detect ingredients in CookeryCook.', links: ['yolo', 'cls'] },
      { id: 'yolo', name: 'YOLOv8', note: 'Ultralytics object detection, trained on a custom annotated dataset.', links: ['cv', 'data', 'python'] },
      { id: 'cls', name: 'Image Classification', note: 'First CookeryCook model, built with Teachable Machine before moving to detection.', links: ['cv', 'dl'] },
      { id: 'dl', name: 'Deep Learning', note: 'Neural-network fundamentals: training, evaluation, iteration.', links: ['pytorch', 'rl'] },
      { id: 'rl', name: 'Reinforcement Learning', note: 'Agents that learn behaviour from reward signals.', links: ['dl'] },
      { id: 'pytorch', name: 'PyTorch', note: 'Framework for building and training deep-learning models.', links: ['dl', 'python'] },
      { id: 'data', name: 'Data Preparation', note: 'Collecting, cleaning, preprocessing and annotating images in YOLO format.', links: ['yolo', 'colab'] },
    ],
  },
  {
    id: 'web',
    title: 'Web Development',
    color: 'pink',
    skills: [
      { id: 'react', name: 'React', note: 'Component-based interfaces and interactive visualisations.', links: ['jsts', 'vite'] },
      { id: 'vite', name: 'Vite', note: 'Dev server and build tooling.', links: ['react'] },
      { id: 'frontend', name: 'Frontend', note: 'Responsive, accessible, animated UI.', links: ['react', 'htmlcss'] },
      { id: 'api', name: 'API Integration', note: 'Connecting a trained model to a web interface for real-time prediction.', links: ['jsts', 'python'] },
    ],
  },
  {
    id: 'tools',
    title: 'Tools',
    color: 'red',
    skills: [
      { id: 'git', name: 'Git / GitHub', note: 'Version control for every project.', links: ['vscode'] },
      { id: 'colab', name: 'Google Colab', note: 'GPU notebooks for training models.', links: ['python', 'data'] },
      { id: 'vscode', name: 'VS Code', note: 'Primary editor for web work.', links: ['jsts', 'git'] },
      { id: 'pycharm', name: 'PyCharm', note: 'IDE for Python projects.', links: ['python'] },
      { id: 'unity', name: 'Unity', note: 'Game engine for interactive 3D projects.', links: ['cpp'] },
    ],
  },
];

export const allSkills = skillGroups.flatMap((g) => g.skills.map((s) => ({ ...s, group: g })));
