import { getThoughts, getMilestones } from '@/lib/notion';
import Hero from '@/components/home/Hero';
import ProfileTabs from '@/components/home/ProfileTabs';
import Timeline from '@/components/home/Timeline';
import ThoughtList from '@/components/home/ThoughtList';

export const revalidate = 60;

export default async function Home() {
  const [thoughts, milestones] = await Promise.all([
    getThoughts(),
    getMilestones(),
  ]);

  return (
    <main className="mx-auto w-full max-w-2xl px-5 pb-24 sm:px-8">
      <Hero />
      <ProfileTabs
        timeline={<Timeline items={milestones} />}
        thoughts={<ThoughtList thoughts={thoughts} />}
      />
    </main>
  );
}
