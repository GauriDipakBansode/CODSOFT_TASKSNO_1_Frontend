import MainLayout from '../layouts/MainLayout';
import HowItWorks from '../components/HowItWorks';

export default function HowToWork() {
  return (
    <MainLayout>
      <section className="section">
        <div className="section-heading">
          <span className="section-tag">GET STARTED</span>
          <h1>From account to portfolio workspace</h1>
          <p>Create an account, add a portfolio, and manage its title and introduction from your dashboard.</p>
        </div>
      </section>
      <HowItWorks />
    </MainLayout>
  );
}
