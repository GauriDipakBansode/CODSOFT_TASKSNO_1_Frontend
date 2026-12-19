import { Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';

export default function NotFound() {
  return (
    <MainLayout>
      <section className="section" style={{ textAlign: 'center' }}>
        <p className="section-tag">404</p>
        <h1>We couldn't find that page.</h1>
        <p style={{ margin: '12px 0 24px' }}>The address may be out of date or the page may have moved.</p>
        <Link className="btn btn-primary" to="/">Back to home</Link>
      </section>
    </MainLayout>
  );
}
