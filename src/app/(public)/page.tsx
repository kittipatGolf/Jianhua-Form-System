import { HeroBanner } from "@/components/layouts";
import { content } from "@/lib/content";
import { HomeActions } from "./_components/HomeActions";

const { home } = content;

/** S01 หน้าแรก (Figma 68:84 / มือถือ 68:6566) */
export default function HomePage() {
  return (
    <>
      <HeroBanner alt={home.heroAlt} desktop={home.heroDesktop} mobile={home.heroMobile} />
      <HomeActions />
    </>
  );
}
