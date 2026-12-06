import { getImageProps } from "next/image";

type HeroImage = { src: string; width: number; height: number };

export type HeroBannerProps = {
  /** คำอธิบายภาพ (ข้อความในภาพ) */
  alt: string;
  /** ภาพ desktop (≥ 768px) */
  desktop: HeroImage;
  /** ภาพมือถือ (< 768px) */
  mobile: HeroImage;
};

/**
 * ภาพแบนเนอร์เต็มความกว้างจอ (Figma "Template/Landing" › Hero)
 * ใช้ภาพแยก desktop / มือถือ (art direction) ความสูงตามสัดส่วนภาพ
 */
export function HeroBanner({ alt, desktop, mobile }: HeroBannerProps) {
  // art direction: ห้ามใช้ preload / loading="eager" (จะโหลดทั้ง 2 ภาพ) ใช้ fetchPriority แทน
  const common = { alt, sizes: "100vw", fetchPriority: "high" } as const;
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, ...desktop });
  const {
    props: { srcSet: mobileSrcSet, ...imgProps },
  } = getImageProps({ ...common, ...mobile });

  return (
    <picture className="block w-full">
      <source media="(min-width: 768px)" srcSet={desktopSrcSet} />
      <source srcSet={mobileSrcSet} />
      <img {...imgProps} alt={alt} className="block h-auto w-full" />
    </picture>
  );
}
