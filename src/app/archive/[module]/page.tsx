import { notFound } from 'next/navigation';
import ArchiveHorizontalPage from '@/components/home/ArchiveHorizontalPage';
import { getMilestones, getThoughts } from '@/lib/notion';
import { MODULES, type ModuleKey } from '@/components/home/storeContent';

export const revalidate = 60;

const MODULE_KEYS = MODULES.map((module) => module.key);

export function generateStaticParams() {
  return MODULE_KEYS.map((module) => ({ module }));
}

export default async function ArchivePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;

  if (!MODULE_KEYS.includes(module as ModuleKey)) {
    notFound();
  }

  const [thoughts, milestones] = await Promise.all([getThoughts(), getMilestones()]);

  return (
    <ArchiveHorizontalPage
      moduleKey={module as ModuleKey}
      milestones={milestones}
      thoughts={thoughts}
    />
  );
}
