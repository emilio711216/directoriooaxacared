
import Link from 'next/link';

export default function Logo() {
  return (
    <Link href="/" className="inline-block">
      <svg
        width="150"
        height="30"
        viewBox="0 0 150 30"
        xmlns="http://www.w3.org/2000/svg"
        className="font-headline"
      >
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style={{ stopColor: 'hsl(var(--primary))' }} />
            <stop offset="100%" style={{ stopColor: 'hsl(var(--accent))' }} />
          </linearGradient>
        </defs>
        <text
          x="0"
          y="22"
          fontFamily="Alegreya, serif"
          fontSize="24"
          fontWeight="bold"
          fill="url(#logoGradient)"
        >
          OAXACA
        </text>
        <text
          x="105"
          y="22"
          fontFamily="Alegreya, serif"
          fontSize="24"
          fontWeight="bold"
          fill="hsl(var(--primary))"
        >
          RED
        </text>
      </svg>
    </Link>
  );
}
