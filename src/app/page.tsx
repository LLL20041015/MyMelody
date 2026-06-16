import PersonalOutroSection from '@/components/home/PersonalOutroSection';
import ProfileModuleSwitcher from '@/components/home/ProfileModuleSwitcher';
import SmoothScroll from '@/components/SmoothScroll';

export const revalidate = 60;

export default function Home() {
  return (
    <main id="top" className="min-h-[100dvh] bg-background">
      <SmoothScroll />
      <ProfileModuleSwitcher />
      <PersonalOutroSection />
    </main>
  );
}
