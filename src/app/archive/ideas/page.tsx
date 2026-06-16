import IdeasArchive from '@/components/ideas/IdeasArchive';
import IdeasGate from '@/components/ideas/IdeasGate';
import { getTier, isAccessConfigured } from '@/lib/ideasAuth';
import { getThoughts } from '@/lib/notion';

// Reading the auth cookies makes this route dynamic; force it so the private
// content is never statically cached and is always fresh after a mutation.
export const dynamic = 'force-dynamic';

export default async function IdeasPage() {
  const tier = await getTier();

  if (tier === 'none') {
    // Not authorized: render the gate only. No thoughts are fetched or exposed.
    return <IdeasGate configured={isAccessConfigured()} />;
  }

  const thoughts = await getThoughts();
  return <IdeasArchive thoughts={thoughts} canEdit={tier === 'edit'} />;
}
