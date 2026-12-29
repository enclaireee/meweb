import type { Lang } from '@/content';
import { SummerTrainPortfolio } from '@/components/SummerTrainPortfolio';

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  return <SummerTrainPortfolio lang={(await params).lang as Lang} />;
}
