import { getContent } from '@/lib/content';
import { BetaZineClient } from '@/components/beta/BetaZineClient';

export const dynamic = 'force-dynamic';

export default async function BetaHomePage() {
  const data = await getContent();
  return <BetaZineClient data={data} />;
}
