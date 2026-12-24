import { cacheLife } from "next/cache";
import Hero from "@/components/Hero";
import AvailableCarsSection from "@/components/AvailableCarsSection";
import WhyChooseUs from "@/components/WhyChooseUs";
import Footer from "@/components/Footer";

async function getToday() {
  "use cache";
  cacheLife("hours");
  return new Date().toISOString().slice(0, 10);
}

export default async function HomePage() {
  const today = await getToday();
  return (
    <main className="flex-1">
      <Hero today={today} />
      <AvailableCarsSection />
      <WhyChooseUs />
      <Footer />
    </main>
  );
}
