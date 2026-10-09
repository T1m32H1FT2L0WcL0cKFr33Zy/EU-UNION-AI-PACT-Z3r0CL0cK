import { Hero } from "@/components/hero";
import { Features } from "@/components/features";
import { Testimonials } from "@/components/testimonials";
import { Pricing } from "@/components/pricing";
import { FAQ } from "@/components/faq";
import { Newsletter } from "@/components/newsletter";
import { ContactForm } from "@/components/contact-form";
import { Footer } from "@/components/footer";
import { CTA } from "@/components/cta";

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <Testimonials />
      <Pricing />
      <FAQ />
      <CTA />
      <Newsletter />
      <ContactForm />
      <Footer />
    </>
  );
}
