import React from 'react';
import { HeroSection } from '../components/home/HeroSection.jsx';
import { FeaturedProfiles } from '../components/home/FeaturedProfiles.jsx';
import { HowItWorks } from '../components/home/HowItWorks.jsx';
import { WhyChooseUs } from '../components/home/WhyChooseUs.jsx';
import { TestimonialsSection } from '../components/home/TestimonialsSection.jsx';
import { MembershipPlans } from '../components/home/MembershipPlans.jsx';
import { ContactSection } from '../components/home/ContactSection.jsx';

export function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedProfiles />
      <HowItWorks />
      <WhyChooseUs />
      <TestimonialsSection />
      <MembershipPlans />
      <ContactSection />
    </>
  );
}
