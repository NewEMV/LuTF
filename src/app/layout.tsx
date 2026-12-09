import type { Metadata } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import { Suspense } from "react";
import "./globals.css";

const nunito = localFont({
  src: [
    { path: "./fonts/Nunito-Regular.ttf", style: "normal" },
    { path: "./fonts/Nunito-Italic.ttf", style: "italic" },
  ],
  variable: "--font-nunito",
  display: "swap",
});
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { CookieConsent } from '@/components/cookie-consent';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { AnalyticsTracker } from '@/components/analytics-tracker';

// Google Analytics 4 — ID vinculado ao Firebase do projeto LucianaTF
const GA_ID = 'G-LHM1QM68RP';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.lucianatelles-psi.com.br'),
  title: "Luciana Telles Ferri | Psicologia",
  description: "Psicóloga com atuação no cuidado de pessoas em momentos de transição, com suporte e escuta qualificada.",
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: 'https://www.lucianatelles-psi.com.br',
    siteName: 'Luciana Telles Ferri | Psicologia',
    title: 'Luciana Telles Ferri | Psicologia',
    description: 'Psicóloga com atuação no cuidado de pessoas em momentos de transição, com suporte e escuta qualificada.',
    images: [
      {
        url: '/images/Hero.webp',
        alt: 'Luciana Telles Ferri | Psicologia',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Luciana Telles Ferri | Psicologia',
    description: 'Psicóloga com atuação no cuidado de pessoas em momentos de transição, com suporte e escuta qualificada.',
    images: ['/images/Hero.webp'],
  },
  verification: {
    google: "463thUJEFIyYdS8yeWmLbuVPc63EkKh0XarHP8AJ39I",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={nunito.variable} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Allison&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-background text-foreground antialiased flex flex-col min-h-screen" suppressHydrationWarning>
        {/* Google Analytics 4 */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_ID}', { page_path: window.location.pathname });
          `}
        </Script>
        <ThemeProvider>
          <AuthProvider>
            <Suspense fallback={null}>
              <AnalyticsTracker />
            </Suspense>
            <Navbar />
            <main className="flex-grow flex flex-col">
              {children}
            </main>
            <Footer />
            <CookieConsent />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
