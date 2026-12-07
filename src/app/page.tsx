import { ChicosHeader } from "@/components/ChicosHeader";
import { HeroSection } from "@/components/HeroSection";
import { HomeClient } from "@/components/HomeClient";
import { fetchPublishedEvents } from "@/lib/loadPublished";

export const revalidate = 120;

export default async function HomePage() {
  const events = await fetchPublishedEvents();

  return (
    <>
      <ChicosHeader />
      <HeroSection />
      <HomeClient events={events} />
    </>
  );
}