import HomePage from '@/components/HomePage';

export const metadata = {
  title: {
    absolute:
      'Mohd Noman Qadri | Software Engineer, Full-Stack & 3D Developer, Flutter & AI Researcher',
  },
  description:
    'Portfolio of Mohd Noman Qadri (Al Qadri Dev) — Full-Stack Developer (MERN, Next.js), Flutter App Developer (Hamaal), 3D Web Developer, and published IJSAT AI/RAG researcher.',
  alternates: { canonical: '/' },
};

export default function Page() {
  return <HomePage />;
}
