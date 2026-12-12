import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ui, type Lang } from '@/content';
import { fontVars } from '../fonts';
import '../globals.css';

export const dynamicParams = false;
export const generateStaticParams = () => [{ lang: 'en' }, { lang: 'id' }];

// Before paint: .js (the world replaces the plain page), and .intro-wait when the opening may play: the main lane
// (/en or /id), at the top, no hash, no reduced motion. The engine removes it on its first intro frame or skip.
const INIT = `(function(d){d.classList.add('js');try{if(/^\\/(en|id)\\/?$/.test(location.pathname)&&!location.hash&&!scrollY&&!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('intro-wait')}catch(e){}})(document.documentElement)`;

const isLang = (l: string): l is Lang => l === 'en' || l === 'id';

// Absolute URLs for og:image, canonical and hreflang. On Vercel: the production domain (preview deploys point their
// canonical at production too); locally: the dev server.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const title = ui.site.title[lang], description = ui.site.description[lang];
  return {
    metadataBase: new URL(site),
    title,
    description,
    openGraph: { type: 'website', title, description, locale: lang === 'id' ? 'id_ID' : 'en_US' },
    twitter: { card: 'summary_large_image', title, description },
    alternates: { canonical: `/${lang}`, languages: { en: '/en', id: '/id' } },
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    // The inline script adds .js before paint (so the class differs from the server HTML).
    <html lang={lang} className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INIT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
