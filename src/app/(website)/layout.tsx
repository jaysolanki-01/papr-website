import { SiteNavigation } from "@/components/website/navigation";
import { Footer } from "@/components/website/footer/footer";

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNavigation />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
