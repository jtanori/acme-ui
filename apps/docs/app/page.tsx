import { connection } from "next/server";
import { LandingPage } from "@/components/home/landing-page";
import { getServerRegistryUrl } from "@/lib/config";

export default async function HomePage() {
  await connection();
  return <LandingPage registryBaseUrl={getServerRegistryUrl()} />;
}
