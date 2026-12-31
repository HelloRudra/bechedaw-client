import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChoose from "@/components/home/WhyChoose";
import Testimonials from "@/components/home/Testimonials";
import CtaBanner from "@/components/home/CtaBanner";
import CategoryGrid from "@/components/CategoryGrid";
import FeaturedListings from "@/components/FeaturedListings";

export default function Home() {
  return (
    <>
      <Hero />
      <section className="mx-auto flex max-w-7xl justify-center px-4 py-16">
        <FeaturedListings />
      </section>
      <HowItWorks />
      <section className="mx-auto flex max-w-7xl justify-center px-4 py-16">
        <CategoryGrid />
      </section>
      <WhyChoose />
      <Testimonials />
      <CtaBanner />
    </>
  );
}
