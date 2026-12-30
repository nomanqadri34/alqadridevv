import { permanentRedirect } from 'next/navigation';

// The paper now lives on the home page; keep old links and search results working.
export default function Page() {
  permanentRedirect('/#research');
}
