import Hero from "@/components/Hero";
import AvailableCarsSection from "@/components/AvailableCarsSection";
import WhyChooseUs from "@/components/WhyChooseUs";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="flex-1">
      <Hero />
      <AvailableCarsSection />
      <WhyChooseUs />
      <Footer />
    </main>
  );
}
