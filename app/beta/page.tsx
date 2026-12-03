import { getContent } from '@/lib/content';
import { WrappedExperience } from '@/components/beta/WrappedExperience';

export const dynamic = 'force-dynamic';

export default async function BetaHomePage() {
  const data = await getContent();
  return <WrappedExperience data={data} />;
}
