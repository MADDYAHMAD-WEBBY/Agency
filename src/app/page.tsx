import type { Metadata } from "next";
import Header, { NavigationSection } from "@/components/ui/hero-01-utils/header";
import AgencyHeroSection from "@/components/ui/hero-01";
import LogoMarqueePreview from "@/components/ui/logo-marquee-demo";
import AboutSection from "@/components/ui/about-section";
import ServicesSection from "@/components/ui/services-section";
import WorksWheelDemo from "@/components/ui/works-wheel-demo";
import SkillsSection from "@/components/ui/SkillsSection";
import IndustriesSection from "@/components/ui/industries-section";
import TestimonialsSection from "@/components/ui/testimonials-section";
import TeamSection from "@/components/ui/team-section";
import FaqSection from "@/components/ui/faq-section";
import CtaSection from "@/components/ui/cta-section";
import SiteFooter from "@/components/ui/site-footer";

const navigationData: NavigationSection[] = [
  {
    title: "Home",
    href: "#",
    isActive: true,
  },
  {
    title: "About us",
    href: "#about",
  },
  {
    title: "Services",
    href: "#services",
  },
  {
    title: "Works",
    href: "#works",
  },

  {
    title: "Pricing",
    href: "#pricing",
  },
];

export const metadata: Metadata = {
  alternates: {
    canonical: "https://mhkmarkedia.com",
  },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 antialiased selection:bg-purple-600 selection:text-white relative">
      <Header navigationData={navigationData} />
      <main className="w-full -mt-[68px] sm:-mt-[96px]">
        <AgencyHeroSection />
        <LogoMarqueePreview />
        <AboutSection />
        <ServicesSection />
        <section id="works" className="w-full relative z-20">
          <WorksWheelDemo />
        </section>
        <SkillsSection />
        <IndustriesSection />
        <TestimonialsSection />
        <TeamSection />
        <FaqSection />
        <CtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}
