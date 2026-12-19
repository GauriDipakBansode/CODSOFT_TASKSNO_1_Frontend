import { Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';

export default function About() {
  return (
    <MainLayout>
      <section className="section">
        <div className="section-heading">
          <span className="section-tag">ABOUT PORTFOLIOHUB</span>
          <h1>A clear place to bring your work together.</h1>
          <p>PortfolioHub helps creators shape a professional portfolio and manage it from one workspace.</p>
          <p style={{ marginTop: 24 }}><Link className="btn btn-primary" to="/register">Create an account</Link></p>
        </div>
      </section>
    </MainLayout>
  );
}
