import { notFound } from 'next/navigation';
import ArchiveHorizontalPage from '@/components/home/ArchiveHorizontalPage';
import { getMilestones } from '@/lib/notion';
import { type ModuleKey } from '@/components/home/storeContent';

export const revalidate = 60;

// `ideas` (auth-gated) and `place` (under-development landing) have their own
// dedicated routes, so the generic horizontal browser only serves these two.
const GENERIC_KEYS: ModuleKey[] = ['timeline', 'about'];

export function generateStaticParams() {
  return GENERIC_KEYS.map((module) => ({ module }));
}

export default async function ArchivePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;

  if (!GENERIC_KEYS.includes(module as ModuleKey)) {
    notFound();
  }

  const milestones = await getMilestones();

  return (
    <ArchiveHorizontalPage
      moduleKey={module as ModuleKey}
      milestones={milestones}
      thoughts={[]}
    />
  );
}
