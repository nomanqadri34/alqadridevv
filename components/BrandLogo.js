import Image from 'next/image';
import Link from 'next/link';

/**
 * Al Qadri Dev brand lock-up matching the signature stacked layout:
 * Left: amber desk-developer icon mark
 * Right: two-line wide geometric "AL QADRI" / "DEV" + "BUILD DEBUG DELIVER"
 */
export default function BrandLogo({ size = 'md', href = '/', onClick }) {
  const s =
    size === 'lg'
      ? {
          mark: 'h-12 w-auto',
          word: 'text-[20px] leading-[1.02] tracking-[0.14em]',
          tag: 'text-[9px] tracking-[0.26em] mt-1.5',
        }
      : {
          mark: 'h-9 sm:h-10 w-auto',
          word: 'text-[14px] sm:text-[16px] leading-[1.02] tracking-[0.15em]',
          tag: 'text-[7px] sm:text-[7.5px] tracking-[0.24em] mt-1',
        };

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="Al Qadri Dev — home"
      className="group inline-flex items-center gap-3 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-lg"
    >
      <Image
        src="/assets/logo-mark.webp"
        alt=""
        width={80}
        height={96}
        priority
        className={`${s.mark} select-none transition-transform duration-300 group-hover:scale-105`}
      />
      <span className="flex flex-col text-left">
        <span className={`font-brand font-bold uppercase text-white ${s.word}`}>
          AL QADRI
        </span>
        <span className={`font-brand font-bold uppercase text-white ${s.word}`}>
          DEV
        </span>
        <span className={`font-brand font-semibold uppercase text-zinc-400 ${s.tag}`}>
          BUILD DEBUG DELIVER
        </span>
      </span>
    </Link>
  );
}
