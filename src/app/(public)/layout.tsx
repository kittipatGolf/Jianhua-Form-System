import { PageHeader, PublicLayout, SiteFooter } from "@/components/layouts";
import { content } from "@/lib/content";

const { site, school, breadcrumb } = content;

/** โครงหน้าฝั่งผู้ปกครองทุกหน้า: ส่วนหัว (แถบชมพู + breadcrumb) · เนื้อหา · ส่วนท้าย */
export default function PublicGroupLayout({ children }: LayoutProps<"/">) {
  return (
    <PublicLayout
      header={
        <PageHeader
          name={school.nameTh}
          subName={school.nameEn}
          logoSrc={site.logoSrc}
          tagline={site.headerTagline}
          breadcrumb={[{ label: breadcrumb.home, href: "/" }, { label: breadcrumb.apply }]}
        />
      }
      footer={
        <SiteFooter
          brand={site.footerBrand}
          items={[
            { label: `${site.contactLabel} ${site.contactPhone}`, href: `tel:${site.contactPhone.replace(/\D/g, "")}` },
            { label: site.website, href: site.websiteUrl, external: true },
          ]}
        />
      }
    >
      {children}
    </PublicLayout>
  );
}
