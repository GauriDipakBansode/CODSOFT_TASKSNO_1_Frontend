
import MainLayout from '../layouts/MainLayout';
import Hero from '../components/Hero';
import Features from '../components/Features';
import HowItWorks from '../components/HowItWorks';
import TemplatesShowcase from '../components/TemplatesShowcase';

function Home() {
  return (
    <MainLayout>
      <Hero />
      <Features />
      <HowItWorks />
      <TemplatesShowcase />
    </MainLayout>
  );
}

export default Home;
