import { getNavigation } from "@/lib/content";
import { Navigation } from "./navigation";

export async function SiteNavigation() {
  return <Navigation links={await getNavigation()} />;
}
