import { getContent } from '@/lib/content';
import { PortfolioClient } from '@/components/beta/PortfolioClient';

export const dynamic = 'force-dynamic';

export default async function BetaHomePage() {
  const data = await getContent();
  return <PortfolioClient data={data} />;
}
