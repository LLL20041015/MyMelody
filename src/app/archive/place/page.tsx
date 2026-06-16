import ComingSoon from '@/components/archive/ComingSoon';
import { MODULES } from '@/components/home/storeContent';

// 个人作品 (Works) is a dedicated landing — under development for now — so it no
// longer goes through the generic horizontal browser.
const place = MODULES.find((module) => module.key === 'place')!;

export default function PlacePage() {
  return (
    <ComingSoon index={place.index} en={place.en} title={place.label} subtitle={place.hint} />
  );
}
