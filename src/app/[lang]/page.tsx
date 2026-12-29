import type { Lang } from '@/content';
import { PaperWorldPortfolio } from '@/components/PaperWorldPortfolio';

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  return <PaperWorldPortfolio lang={(await params).lang as Lang} />;
}
