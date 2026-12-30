export type ProjectCategory = 'ai' | 'clients' | 'mobile' | 'web' | 'landing';

export type Project = {
  slug: string;
  title: string;
  category: ProjectCategory;
  /** Short card/meta description (kept under ~160 chars for SEO). */
  description: string;
  tech: string[];
  image: string;
  imageAlt: string;
  liveUrl?: string;
  github?: string;
  video?: string;
  /** Public places to open the product when it is more than one website. */
  links?: { label: string; href: string }[];
  /** Phone recordings shown side by side on the case study page. */
  apps?: { label: string; description: string; video: string; poster: string }[];
  client?: string;
  platforms?: string[];
  featured?: boolean;
  /** Texture shown on the 3D device mock-up (see scripts/optimize-images.mjs). */
  texture?: string;
  device?: 'laptop' | 'phone';
  caseStudy?: {
    overview: string;
    challenge: string;
    solution: string[];
    deliverables: string[];
  };
};

export const categoryLabels: Record<ProjectCategory | 'all', string> = {
  all: 'All Work',
  ai: 'AI / ML',
  clients: 'Client Projects',
  mobile: 'Mobile Apps',
  web: 'Web Apps',
  landing: 'Landing Pages',
};

export const projects: Project[] = [
  {
    slug: 'hamaal-porter-app',
    title: 'Hamaal — Porter & Logistics Platform',
    category: 'mobile',
    client: 'Hamaal Pvt Ltd',
    description:
      'On-demand porter & goods-transport platform for Kashmir: Flutter customer app, driver app and admin dashboard on a Node.js + TypeScript backend.',
    tech: ['Flutter', 'Dart', 'Node.js', 'TypeScript', 'Redis', 'Docker', 'REST APIs'],
    platforms: ['Android', 'iOS', 'Admin Web'],
    image: '/assets/projects/hamaal-apps.webp',
    imageAlt: 'Hamaal customer app, driver app and admin panel shown side by side',
    video: '/media/projects/hamaal-porter-app-full.mp4',
    links: [
      { label: 'Customer app', href: 'https://play.google.com/store/apps/details?id=com.hamaal.customer_app' },
      { label: 'Driver app', href: 'https://play.google.com/store/apps/details?id=com.hamaal.driver_app' },
      { label: 'Admin panel', href: 'https://admin.hamaal.in/' },
    ],
    apps: [
      {
        label: 'Customer app',
        description: 'Set pickup and drop, compare vehicles and fares, add goods, then book and pay.',
        video: '/media/projects/hamaal-customer.mp4',
        poster: '/assets/projects/hamaal-customer.webp',
      },
      {
        label: 'Driver app',
        description: 'Go online, track earnings and trips, and manage the wallet and rewards.',
        video: '/media/projects/hamaal-driver.mp4',
        poster: '/assets/projects/hamaal-driver.webp',
      },
    ],
    texture: '/textures/projects/hamaal-apps.webp',
    device: 'phone',
    featured: true,
    caseStudy: {
      overview:
        'Hamaal is a Kashmir-focused logistics product (similar to Porter) built for Hamaal Pvt Ltd. It connects customers who need goods moved with verified local drivers and gives the operations team full control from a central dashboard.',
      challenge:
        'Build three connected products — a customer app, a driver app and an admin dashboard — that work reliably on regional networks, keep trip state in sync in real time and are easy to deploy and scale.',
      solution: [
        'Customer app (Flutter): pickup/drop selection on a map, vehicle choice, fare estimate, booking and live trip tracking.',
        'Driver app (Flutter): online/offline availability, incoming trip requests with accept/decline, navigation and earnings.',
        'Admin dashboard: drivers, customers, trips, pricing and KPIs in one place for the operations team.',
        'Backend in Node.js + TypeScript with Redis for fast trip/driver state, caching and queues.',
        'Containerised with Docker for repeatable deployments across environments.',
      ],
      deliverables: ['Customer App', 'Driver App', 'Admin Dashboard', 'Node.js/TypeScript API', 'Redis layer', 'Docker deployment'],
    },
  },
  {
    slug: 'pj-bite',
    title: 'PJ Bite — Natural Dried Fruits Store',
    category: 'clients',
    client: 'PJ Bite',
    description:
      'Full e-commerce store for 100% natural dried fruits & snacks, built with Next.js and MongoDB: catalogue, search, cart, wishlist, accounts and checkout.',
    tech: ['Next.js', 'React', 'MongoDB', 'Node.js', 'Tailwind CSS', 'SEO'],
    image: '/assets/projects/pjbite.webp',
    video: '/media/projects/pj-bite-full.mp4',
    imageAlt: 'PJ Bite e-commerce home page with Alphonso mango dice offer',
    liveUrl: 'https://www.pjbite.com/',
    texture: '/textures/projects/pjbite.webp',
    device: 'laptop',
    featured: true,
    caseStudy: {
      overview:
        'PJ Bite sells farm-direct, preservative-free dried fruits and vegetables. The brand needed a fast, trustworthy online store that ranks well and converts on mobile.',
      challenge:
        'Present a growing catalogue with offers and product claims clearly, keep the store fast on mobile networks, and give the team an easy way to manage products and orders.',
      solution: [
        'Next.js (App Router) storefront with server rendering for SEO and fast first load.',
        'MongoDB product, cart, wishlist, user and order models with an admin workflow.',
        'Search, promotional banners, product badges (no added sugar, no preservatives) and newsletter capture.',
        'Technical SEO: metadata, Open Graph, structured data and optimised images.',
      ],
      deliverables: ['Storefront', 'Product catalogue & search', 'Cart / wishlist / accounts', 'Admin & order flow', 'SEO setup'],
    },
  },
  {
    slug: 'love-and-parampara',
    title: 'Love & Parampara Films',
    category: 'clients',
    client: 'Love & Parampara Photography & Films',
    description:
      'Luxury wedding photography & films website for a Varanasi studio, built with Next.js and MongoDB — cinematic galleries, enquiry form and local SEO.',
    tech: ['Next.js', 'React', 'MongoDB', 'Tailwind CSS', 'Local SEO'],
    image: '/assets/projects/loveandparampara.webp',
    video: '/media/projects/love-and-parampara-full.mp4',
    imageAlt: 'Love & Parampara wedding photography website hero — Refined Wedding Editorials',
    liveUrl: 'https://loveandparampara.in/',
    texture: '/textures/projects/loveandparampara.webp',
    device: 'laptop',
    featured: true,
    caseStudy: {
      overview:
        'Love & Parampara is a premium wedding photography and cinematic film studio in Varanasi. The website had to feel as refined as their work and bring in qualified wedding enquiries.',
      challenge:
        'Showcase heavy, high-resolution imagery and films without slowing the site down, and rank for competitive local searches such as “wedding photographer in Varanasi”.',
      solution: [
        'Editorial, image-led Next.js design with elegant typography and smooth motion.',
        'MongoDB-backed enquiry / proposal form capturing wedding details for the studio.',
        'Image optimisation and lazy loading for fast galleries.',
        'Local SEO: targeted metadata, Open Graph images and LocalBusiness structured data.',
      ],
      deliverables: ['Website design & build', 'Galleries & films', 'Enquiry form + database', 'Local SEO'],
    },
  },
  {
    slug: 'aadhaar-analytics-platform',
    title: 'Aadhaar Analytics Platform',
    category: 'ai',
    tech: ['React.js', 'Python', 'Data Analytics', 'ML'],
    github: 'https://github.com/nomanqadri34/Aadhaar-Analytics-Platform',
    image: '/assets/thumbnails/adhhar analtics platform.jpg',
    imageAlt: 'Aadhaar Analytics Platform dashboard',
    video: '/adhhar analtics platform.mp4',
    texture: '/textures/projects/aadhaar.webp',
    device: 'laptop',
    description:
      'Unlocking societal trends in Aadhaar enrolment using pattern recognition, anomaly detection, predictive intelligence, and policy insights.',
    liveUrl: 'https://aadhaar-analytics-platform.vercel.app/',
  },
  {
    slug: 'github-bug-detection',
    title: 'GitHub Bug Detection',
    category: 'ai',
    tech: ['Python', 'ML', 'Scikit-learn', 'Flask', 'RAG'],
    github: 'https://github.com/nomanqadri34/',
    image: '/assets/thumbnails/github-bug-detection.jpg',
    imageAlt: 'GitHub Bug Detection ML application',
    video: '/github-bug-detection.mp4',
    description:
      'AI/ML system that classifies GitHub issues and analyses codebases — the basis of my IJSAT research paper on hybrid ML + RAG.',
    liveUrl: 'https://github-bug-detection.vercel.app/',
  },
  {
    slug: 'job-hunter',
    title: 'Job Hunter',
    category: 'ai',
    tech: ['Python', 'ML', 'NLP', 'React'],
    github: 'https://github.com/nomanqadri34/',
    image: '/assets/thumbnails/jobhunter.jpg',
    imageAlt: 'Job Hunter ML job recommendation app',
    video: '/jobhunter.mp4',
    description: 'Machine Learning powered job search and recommendation engine.',
    liveUrl: 'https://jobhunter-seven.vercel.app/',
  },
  {
    slug: 'alanxa-ai',
    title: 'Alanxa.ai',
    category: 'clients',
    client: 'Alanxa AI',
    tech: ['React.js', 'Node.js', 'MongoDB', 'TailwindCSS', 'AI/ML'],
    github: 'https://github.com/nomanqadri34',
    image: '/assets/thumbnails/alanxa-ai.jpg',
    imageAlt: 'Alanxa.ai AI training and data solutions website',
    video: '/alanxa-ai.mp4',
    texture: '/textures/projects/alanxa.webp',
    device: 'laptop',
    featured: true,
    description:
      'AI training and data solutions platform for multilingual intelligence, cultural understanding, and high-quality data workflows—connecting businesses, experts, and freelancers.',
    liveUrl: 'https://www.alanxa.ai',
  },
  {
    slug: 'tej-civils-edtech',
    title: 'Tej Civils EdTech',
    category: 'clients',
    tech: ['React.js', 'Node.js', 'MongoDB', 'Razorpay'],
    github: 'https://github.com/nomanqadri34',
    image: '/assets/thumbnails/tejcivislras.jpeg',
    video: '/media/projects/tej-civils-edtech-full.mp4',
    imageAlt: 'Tej Civils EdTech platform',
    description:
      'EdTech platform for RAS, PSI, and civil service exam preparation with courses, tests, and student management.',
    liveUrl: 'https://tejcivilsedtech.com/',
  },
  {
    slug: 'ssd-international',
    title: 'SSD International',
    category: 'clients',
    tech: ['React.js', 'Tailwind CSS', 'Cloudinary', 'Nodemailer'],
    github: 'https://github.com/nomanqadri34',
    image: '/assets/thumbnails/ssd1.jpg',
    imageAlt: 'SSD International B2B website',
    video: '/ssd1.mp4',
    description: 'SSD International a B2B brand in clothing, accessories & corporate gifting.',
    liveUrl: 'https://www.thessdinternational.com/',
  },
  {
    slug: 'mumtaz-studio',
    title: 'Mumtaz Studio',
    category: 'clients',
    tech: ['React.js', 'Firebase', 'Cloudinary', 'Nodemailer'],
    github: 'https://github.com/nomanqadri34',
    image: '/assets/thumbnails/mumtaz1.jpg',
    imageAlt: 'Mumtaz Studio photography website',
    video: '/mumtaz1.mp4',
    description: 'Photography studio portfolio and booking management system.',
    liveUrl: 'https://www.mumtazstudio.in',
  },
  {
    slug: 'vcx-mart',
    title: 'VCX Mart',
    category: 'clients',
    tech: ['React.js', 'Node.js', 'MongoDB', 'Stripe'],
    github: 'https://github.com/nomanqadri34',
    image: '/assets/thumbnails/vcxmart.jpg',
    imageAlt: 'VCX Mart multi-vendor B2B marketplace',
    video: '/vcxmart.mp4',
    description:
      'B2B subscription-based e-commerce platform enabling vendors to sell products with multi-vendor management.',
    liveUrl: 'https://vcxmart.com',
  },
  {
    slug: 'three60onwards',
    title: 'Three60onwards',
    category: 'clients',
    tech: ['React.js', 'Node.js', 'MongoDB', 'Stripe'],
    github: 'https://github.com/nomanqadri34/',
    image: '/assets/thumbnails/three1.jpg',
    imageAlt: 'Three60onwards e-commerce store',
    video: '/three1.mp4',
    description: 'E-commerce platform with product management, cart functionality, and secure payments.',
    liveUrl: 'https://www.three60onwards.in',
  },
  {
    slug: 'blog-website',
    title: 'Blog Website',
    category: 'web',
    tech: ['React.js', 'Node.js', 'MongoDB', 'Firebase'],
    github: 'https://github.com/nomanqadri34/alqadriblog',
    image: '/assets/thumbnails/blog1.jpg',
    imageAlt: 'Full-featured blog platform',
    video: '/blog1.mp4',
    description: 'A full-featured blog platform with authentication, admin panel, and cloud image uploads.',
  },
  {
    slug: 'learning-management-system',
    title: 'Learning Management System',
    category: 'web',
    tech: ['React.js', 'Node.js', 'MongoDB'],
    github: 'https://github.com/nomanqadri34/Lms',
    image: '/assets/thumbnails/lms.jpg',
    imageAlt: 'Learning management system',
    video: '/lms.mp4',
    description: 'A learning management system for online courses and student tracking.',
  },
  {
    slug: 'car-rental',
    title: 'Car Rental',
    category: 'web',
    tech: ['MongoDB', 'Express', 'React', 'Node'],
    github: 'https://github.com/nomanqadri34/al-qadri-car-frontend',
    image: '/assets/thumbnails/Easycar.jpg',
    imageAlt: 'Car rental booking platform',
    video: '/Easycar.mp4',
    description: 'A car rental platform with booking, admin, and payment features.',
  },
  {
    slug: 'gym-landing-page',
    title: 'Gym Landing Page',
    category: 'landing',
    tech: ['HTML', 'CSS', 'JavaScript'],
    github: 'https://github.com/nomanqadri34/Gym-landing-page',
    image: '/assets/thumbnails/gym1.jpg',
    imageAlt: 'Gym landing page',
    video: '/gym1.mp4',
    description: 'A modern landing page for a gym business.',
  },
  {
    slug: 'personal-portfolio-v1',
    title: 'Personal Portfolio (v1)',
    category: 'landing',
    tech: ['HTML', 'CSS', 'JavaScript'],
    github: 'https://github.com/nomanqadri34/al-qadri-portfolio',
    image: '/assets/thumbnails/p1.jpg',
    imageAlt: 'First personal portfolio website',
    video: '/p1.mp4',
    description: 'A personal portfolio website to showcase projects and skills.',
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/** Projects rendered as 3D device mock-ups in the Projects island. */
export const devices3D = projects.filter((p) => p.texture && p.featured);

