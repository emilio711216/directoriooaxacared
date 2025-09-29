
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Image from 'next/image';

export default function Logo() {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const docRef = doc(db, 'siteConfiguration', 'main');
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setLogoUrl(data.logoUrl || null);
      } else {
        setLogoUrl(null);
      }
      setLoading(false);
    }, (error) => {
        console.error("Error fetching logo from Firestore:", error);
        setLogoUrl(null);
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="h-[30px] w-[150px] bg-muted rounded-md animate-pulse"></div>;
  }

  if (logoUrl) {
    return (
      <Link href="/" className="inline-block relative w-[150px] h-[30px]">
        <Image src={logoUrl} alt="Oaxaca Red Logo" fill style={{ objectFit: 'contain' }} priority />
      </Link>
    );
  }

  // Fallback to SVG if no URL is set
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
          x="110"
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

    