import type { Lang } from '@/content';
import { ArchipelagoPortfolio } from '@/world/ArchipelagoPortfolio';

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  return <ArchipelagoPortfolio lang={(await params).lang as Lang} />;
}
