import Head from 'next/head';
import FloatingNavbar from '@/components/landing/FloatingNavbar';
import HeroSection from '@/components/landing/HeroSection';
import LogoCloudSection from '@/components/landing/LogoCloudSection';
import FloatingCollageSection from '@/components/landing/FloatingCollageSection';
import EditorialStatementSection from '@/components/landing/EditorialStatementSection';
import AlternatingFeaturesSection from '@/components/landing/AlternatingFeaturesSection';
import BuiltForTeamsSection from '@/components/landing/BuiltForTeamsSection';
import TestimonialSection from '@/components/landing/TestimonialSection';
import LatestUpdatesSection from '@/components/landing/LatestUpdatesSection';
import FinalCTASection from '@/components/landing/FinalCTASection';
import FooterSection from '@/components/landing/FooterSection';

export default function Home() {
  return (
    <>
      <Head>
        <title>AgentFlow | Autonomous Operations Substrate for Enterprise</title>
        <meta
          name="description"
          content="Transform natural language instructions into executable, self-healing multi-agent workflows with Apple-grade polish and enterprise governance."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] relative overflow-x-hidden transition-colors duration-300 selection:bg-[#181818] selection:text-[#FAF9F5] dark:selection:bg-[#FAF9F5] dark:selection:text-[#181818]">
        <FloatingNavbar />
        <HeroSection />
        <LogoCloudSection />
        <FloatingCollageSection />
        <EditorialStatementSection />
        <AlternatingFeaturesSection />
        <BuiltForTeamsSection />
        <TestimonialSection />
        <LatestUpdatesSection />
        <FinalCTASection />
        <FooterSection />
      </div>
    </>
  );
}
