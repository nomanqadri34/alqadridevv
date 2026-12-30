import { toast } from 'react-toastify';

const ENTITIES = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };

export const plainText = (html = '') =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (m) => ENTITIES[m])
    .replace(/\s+/g, ' ')
    .trim();

export const readTime = (html) => `${Math.max(1, Math.ceil(plainText(html).split(' ').length / 200))} min read`;

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

/** Images are resized by Cloudinary when they are hosted there. */
const resized = (url = '', width) =>
  url.replace('res.cloudinary.com/dzhypofiv/image/upload/', `res.cloudinary.com/dzhypofiv/image/upload/f_auto,q_auto,w_${width}/`);

export const coverOf = (post, width) => resized(post.featuredImage || post.image, width);
export const authorPhoto = (post) => resized(post.authorImage, 96);

export const postHref = (post) => `/post/${post._id}`;

export async function sharePost(platform, post) {
  const url = `${window.location.origin}/post/${post.slug || post._id}`;
  const enc = encodeURIComponent;
  const targets = {
    twitter: `https://twitter.com/intent/tweet?text=${enc(`Check out this article: ${post.title}`)}&url=${enc(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`,
  };
  if (targets[platform]) {
    window.open(targets[platform], '_blank', 'noopener');
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    toast.success('Link copied to clipboard!');
  } catch {
    toast.error('Could not copy the link');
  }
}
