import { SiteNavigation } from "@/components/website/navigation";
import { Footer } from "@/components/website/footer/footer";
import { CookieConsent } from "@/components/website/consent/cookie-consent";

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNavigation />
      <main id="main">{children}</main>
      <Footer />
      <CookieConsent />
    </>
  );
}
