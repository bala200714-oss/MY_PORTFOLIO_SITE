/**
 * Central single source of truth for the Architectural 3D World.
 * Palette, camera waypoints, chapter scroll ranges, and preserved personal data.
 */

export const PALETTE = {
  ivoryLight: '#FCFBF8',
  ivory: '#F7F4EE',
  warmStone: '#EAE3D6',
  plaster: '#F2EDE4',
  concrete: '#DCD5C9',
  ink: '#171513',
  muted: '#6E655B',
  orange: '#F15A24',
  orangeDeep: '#D94613',
  orangeGlow: '#FF8657',
  brass: '#C18B3C',
  oak: '#875736',
  oakLight: '#B4825A',
  walnut: '#3F281C',
  skyTop: '#FDFCFA',
  skyBottom: '#EDE6DA',
};

/**
 * Scroll timeline map (normalized 0.0 -> 1.0) matching planned chapters.
 */
export const CHAPTERS = [
  { id: 'hero', index: '00', label: 'Arrival', range: [0.0, 0.14] },
  { id: 'booklet', index: '01', label: 'The Booklet', range: [0.14, 0.30] },
  { id: 'clouds', index: '02', label: 'Cloud Gate', range: [0.30, 0.42] },
  { id: 'exterior', index: '03', label: 'The Pavilion', range: [0.42, 0.56] },
  { id: 'interior', index: '04', label: 'Hall of Doors', range: [0.56, 0.78] },
  { id: 'gallery', index: '05', label: 'Selected Work', range: [0.78, 0.90] },
  { id: 'outro', index: '06', label: 'Horizon', range: [0.90, 1.0] },
];

/**
 * Planned camera spline waypoints for the cinematic indoor/outdoor journey.
 * Foundation stage uses these coordinates as the reference trajectory.
 */
export const CAMERA_WAYPOINTS = [
  { pos: [0, 1.8, 10.5], lookAt: [0, 1.35, 0] },   // Hero arrival
  { pos: [-1.4, 2.1, 6.2], lookAt: [0, 1.15, -2] }, // Booklet study
  { pos: [0.6, 2.4, 1.0], lookAt: [0, 1.5, -12] },  // Cloud gate
  { pos: [2.2, 2.2, -10.5], lookAt: [0, 1.8, -24] },// House exterior
  { pos: [0, 1.65, -22.5], lookAt: [0, 1.6, -34] }, // Hall of doors
  { pos: [0, 1.85, -36.0], lookAt: [0, 1.5, -48] }, // Exit corridor / outro
];

/**
 * Preserved personal assets & portfolio content from the existing project.
 */
export const PROFILE = {
  name: 'Bala Murali',
  firstName: 'BALA',
  lastName: 'MURALI',
  role: 'Computer Science Student & Creative Frontend Developer',
  location: 'Tamil Nadu, India',
  email: 'bala200714@gmail.com',
  phone: '+91 9843830486',
  github: 'https://github.com/bala200714-oss',
  linkedin: 'https://www.linkedin.com/in/bala-murali-s-a7b360407?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  instagram: 'https://www.instagram.com/___dark__bloom__?dmpr=MWppOTh1cDgwN3Vkbw==',
  portraitHq: './assets/bala-cutout.png',
  portraitSource: './assets/bala-portrait-source.jpg',
  education: {
    degree: 'B.Sc. Computer Science',
    institution: 'Sacred Heart College of Arts and Science, Dindigul',
    affiliation: 'Madurai Kamaraj University',
  },
  doors: [
    {
      id: 'education',
      room: 'ROOM 01',
      title: 'Education',
      summary:
        'B.Sc. Computer Science at Sacred Heart College of Arts and Science, Dindigul, affiliated with Madurai Kamaraj University.',
    },
    {
      id: 'craft',
      room: 'ROOM 02',
      title: 'My Craft',
      summary:
        'Combining clean frontend foundations with thoughtful details, responsive layouts, and motion that serves the experience.',
    },
    {
      id: 'future',
      room: 'ROOM 03',
      title: 'The Future',
      summary:
        'Growing toward full-stack development, stronger engineering practices, and richer interactive 3D web experiences.',
    },
  ],
  projects: [
    {
      id: 'portfolio',
      index: '01',
      title: 'Interactive 3D Developer Portfolio',
      category: 'Web Experience',
      stack: ['REACT', 'THREE.JS', 'R3F', 'GSAP'],
      repo: 'https://github.com/balamurali/3d-portfolio',
    },
    {
      id: 'civicai',
      index: '02',
      title: 'CivicAI — Smart City Complaint Management',
      category: 'Academic Project · In Development',
      stack: ['REACT', 'NODE.JS', 'MONGODB'],
      repo: 'https://github.com/balamurali/civicai',
    },
    {
      id: 'todo',
      index: '03',
      title: 'Todo & Task Management Application',
      category: 'Productivity Web App',
      stack: ['REACT', 'NODE.JS', 'MONGODB'],
      repo: 'https://github.com/balamurali/todo-management-app',
    },
  ],
};
