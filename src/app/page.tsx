import PersonalIntroSection from '@/components/home/PersonalIntroSection';
import PersonalOutroSection from '@/components/home/PersonalOutroSection';
import ProfileModuleSwitcher from '@/components/home/ProfileModuleSwitcher';

export const revalidate = 60;

export default function Home() {
  return (
    <main id="top" className="min-h-screen bg-background">
      <PersonalIntroSection />
      <ProfileModuleSwitcher />
      <PersonalOutroSection />
    </main>
  );
}
