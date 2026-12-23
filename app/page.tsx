import Hero from "@/components/Hero";
import AvailableCarsSection from "@/components/AvailableCarsSection";

export default function HomePage() {
  return (
    <main className="flex-1">
      <Hero />
      <AvailableCarsSection />
    </main>
  );
}
