/** Work history and education. Dates and duties follow the resume in /public/assets. */
export type Experience = {
  title: string;
  company: string;
  duration: string;
  type: string;
  location: string;
  responsibilities: string[];
  achievements: string[];
};

/** Most recent first. */
export const experiences: Experience[] = [
  {
    title: 'Full Stack Developer',
    company: 'Alanxa AI',
    duration: 'Jan 2026 - Present',
    type: 'Contract',
    location: 'Remote',
    responsibilities: [
      'Developing scalable full-stack applications using MERN stack',
      'Building internal dashboards and training tools for data annotation',
      'Working on optimized frontend architectures and backend RESTful APIs',
      'Collaborating directly with the CEO to shape product requirements',
    ],
    achievements: [
      'Launched main product website with modern responsive UI',
      'Ensured high performance and reliable software architecture',
    ],
  },
  {
    title: 'Freelance Full Stack Developer',
    company: 'Self-employed',
    duration: 'Dec 2024 - Present',
    type: 'Freelance',
    location: 'India',
    responsibilities: [
      'Built and deployed web applications using MERN and Python',
      'Developed APIs, authentication and third-party integrations',
      'Managed client projects end to end',
    ],
    achievements: [],
  },
  {
    title: 'Full Stack Web Developer',
    company: 'Gozler Ed Tech Pvt Ltd',
    duration: 'Sept 2025 - Jan 2026',
    type: 'Full-time',
    location: 'Remote',
    responsibilities: [
      'Built full-stack MERN applications with secure APIs and optimized databases',
      'Integrated payments and email OTP',
      'Improved performance and collaborated with teams',
      'Managed deployments and Git workflows across cloud platforms',
    ],
    achievements: ['Improved application performance by 40%', 'Successfully delivered 5+ client projects'],
  },
  {
    title: 'Web Developer Intern',
    company: 'CodeSpaze',
    duration: 'Oct 2024 - Dec 2024',
    type: 'Internship',
    location: 'Remote',
    responsibilities: [
      'Developed a responsive portfolio website using React.js, with Home, About, Services, Work Experience, Team and Contact pages',
      'Showcased skills, projects and professional experience with smooth navigation and optimized performance',
      'Participated in code reviews and team meetings',
    ],
    achievements: ['Completed 3 major projects during internship', 'Received excellent feedback from mentors'],
  },
  {
    title: 'Data Annotator',
    company: 'Han Digital Solution Pvt Ltd',
    duration: 'July 2024 - Sept 2024',
    type: 'Contract',
    location: 'Remote',
    responsibilities: [
      'Annotated and labeled data for ML/AI training datasets',
      'Ensured data quality and accuracy standards',
      'Collaborated with AI/ML teams for project requirements',
    ],
    achievements: ['Processed 10,000+ data points with 98% accuracy', 'Contributed to 2 major AI projects'],
  },
];

export const education = [
  { degree: 'MCA (Master of Computer Applications)', institute: 'Jamia Hamdard University, New Delhi', year: '2025 - 2027', grade: 'Pursuing' },
  { degree: 'B.Sc (Mathematics & Computer Science)', institute: 'Integral University, Lucknow', year: '2021 - 2024', grade: 'CGPA: 8.0/10' },
  { degree: '12th Grade (PCM)', institute: 'N.S Children Academy, Gorakhpur', year: '2021', grade: 'First Division' },
  { degree: 'High School', institute: 'Stepping Stone Inter College, Gorakhpur', year: '2019', grade: 'Distinction' },
];
