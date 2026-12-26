import { LandingPage } from "@/components/home/landing-page";
import { getServerRegistryUrl } from "@/lib/config";

export default function HomePage() {
  return <LandingPage registryBaseUrl={getServerRegistryUrl()} />;
}
