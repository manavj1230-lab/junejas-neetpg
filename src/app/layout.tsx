import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { AnalyticsTracker } from '@/components/AnalyticsTracker';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://rootprep.space'),
  title: {
    default: 'RootPrep — NEET PG & INI-CET FSRS Spaced Repetition Flashcards',
    template: '%s | RootPrep',
  },
  description:
    'Master NEET PG, INI-CET, and MBBS exams with curated Anki FSRS spaced repetition flashcards, image occlusion, PYQ pearls, and comparison tables. Try free for 7 days.',
  keywords: [
    'RootPrep',
    'NEET PG flashcards',
    'INI-CET flashcards',
    'Anki NEET PG',
    'FSRS spaced repetition',
    'MBBS active recall',
    'NEET PG preparation app',
    'medical flashcards India',
  ],
  alternates: {
    canonical: '/',
  },
  verification: {
    google: '9Uh1W9UW59AzTN0Kyt0rIT4iGZmaqOaFWE14Tj5OKPA',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  openGraph: {
    title: 'RootPrep — NEET PG & INI-CET FSRS Flashcards',
    description:
      'High-yield FSRS spaced repetition flashcards, anatomy image occlusion, and clinical pearls for NEET PG & INI-CET. Start your 7-day free trial.',
    url: 'https://rootprep.space',
    siteName: 'RootPrep',
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: '/og-rootprep.png',
        width: 1200,
        height: 630,
        alt: 'RootPrep — NEET PG & INI-CET FSRS Flashcards',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RootPrep — NEET PG & INI-CET Flashcards',
    description:
      'High-yield FSRS spaced repetition flashcards, comparison tables, and image occlusion for NEET PG, INI-CET & MBBS exams.',
    images: ['/og-rootprep.png'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'RootPrep',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
  },
};

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'RootPrep',
      url: 'https://rootprep.space',
      description:
        'High-yield Anki FSRS spaced repetition flashcards for NEET PG, INI-CET, and MBBS exams.',
    },
    {
      '@type': 'SoftwareApplication',
      name: 'RootPrep — NEET PG Flashcards',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web, Android, iOS',
      url: 'https://rootprep.space',
      description:
        'Active recall flashcards powered by the FSRS spaced repetition algorithm for Anatomy, Physiology, Biochemistry, Pharmacology, Microbiology, Forensic Medicine, General Surgery, Orthopedics, and Dermatology.',
      offers: [
        {
          '@type': 'Offer',
          name: 'Monthly Plan',
          price: '99',
          priceCurrency: 'INR',
        },
        {
          '@type': 'Offer',
          name: 'Annual Plan',
          price: '799',
          priceCurrency: 'INR',
        },
        {
          '@type': 'Offer',
          name: 'Lifetime Access',
          price: '1499',
          priceCurrency: 'INR',
        },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is RootPrep?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'RootPrep (rootprep.space) is a NEET PG and INI-CET spaced repetition flashcard web app using the Anki FSRS algorithm, image occlusion, and high-yield comparison tables.',
          },
        },
        {
          '@type': 'Question',
          name: 'Which MBBS subjects are included on RootPrep?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'RootPrep includes 9 live subjects: Anatomy, Physiology, Biochemistry, Pharmacology, Microbiology, Forensic Medicine, General Surgery, Orthopedics, and Dermatology, organized by MBBS Prof year and topic subdecks.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does RootPrep offer a free trial?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes, every student gets a 7-day full free trial with access to all curated decks and FSRS scheduling, with optional UPI plans starting at ₹99/month, ₹799/year, or ₹1,499 lifetime.',
          },
        },
      ],
    },
  ],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f4f5f7',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full overflow-x-clip" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('rootprep_theme');if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(STRUCTURED_DATA),
          }}
        />
      </head>
      <body className={`${inter.className} min-h-full overflow-x-clip bg-[#f4f5f7] text-[#111827] dark:bg-[#0f131a] dark:text-[#eef2f6] antialiased flex flex-col`}>
        <AnalyticsTracker />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
