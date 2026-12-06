import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/hooks';

function LegalPage({ title, children }) {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <div className="eyebrow">Legal</div>
        <h1>{title}</h1>
        <p className="note">Template text — have this reviewed before launch.</p>
        {children}
      </div>
    </section>
  );
}

export function Privacy() {
  usePageMeta('Privacy Policy');
  return (
    <LegalPage title="Privacy Policy">
      <h3>Information we collect</h3>
      <p>When you send an enquiry or create an account we collect your name, email, phone number and the details you choose to share. Payments are processed by Razorpay; we do not store card or bank details.</p>
      <h3>How we use it</h3>
      <p>To reply to enquiries, give you access to purchased courses and provide support. We do not sell your data.</p>
      <h3>Contact</h3>
      <p>For any privacy request, contact us via the <Link className="red" to="/contact">contact page</Link>.</p>
    </LegalPage>
  );
}

export function Terms() {
  usePageMeta('Terms');
  return (
    <LegalPage title="Terms of Use">
      <h3>Course access</h3>
      <p>Purchasing a course gives one person personal, non-transferable access to its videos. Sharing login details or video links is not allowed.</p>
      <h3>Refunds</h3>
      <p>[Refund policy to be decided by Zed Plus KENNEL before launch.] Contact us if you face a technical problem.</p>
      <h3>Training advice</h3>
      <p>Course content is educational. Work with a qualified trainer for dogs showing serious behaviour problems.</p>
    </LegalPage>
  );
}

export function NotFound() {
  usePageMeta('Page Not Found');
  return (
    <section className="section center">
      <div className="container">
        <div className="eyebrow">Error 404</div>
        <h1>Page Not Found</h1>
        <p className="lead">The page you are looking for does not exist.</p>
        <Link to="/" className="btn btn-red">Back to Home</Link>
      </div>
    </section>
  );
}
