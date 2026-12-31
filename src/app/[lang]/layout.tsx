import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { ui, type Lang } from '@/content';
import { fontVars } from '../fonts';
import '../globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#78a6bc',
};

export const dynamicParams = false;
export const generateStaticParams = () => [{ lang: 'en' }, { lang: 'id' }];

const isLang = (l: string): l is Lang => l === 'en' || l === 'id';

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'http://localhost:3000';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const title = ui.site.title[lang];
  const description = ui.site.description[lang];
  return {
    metadataBase: new URL(site),
    title,
    description,
    openGraph: {
      type: 'website',
      title,
      description,
      locale: lang === 'id' ? 'id_ID' : 'en_US',
    },
    twitter: { card: 'summary_large_image', title, description },
    alternates: { canonical: `/${lang}`, languages: { en: '/en', id: '/id' } },
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
