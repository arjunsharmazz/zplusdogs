import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { usePageMeta } from '../lib/hooks';
import { ADDRESS } from '../lib/social';

const UPDATED = '28 December 2026'; // change this whenever the text below changes

function LegalPage({ title, children }) {
  return (
    <section className="section">
      <div className="container legal">
        <div className="eyebrow">Legal</div>
        <h1>{title}</h1>
        <p className="note">Last updated: {UPDATED}</p>
        {children}
      </div>
    </section>
  );
}

function LegalContact() {
  const { config, telUrl, mailUrl } = useSite();
  return (
    <ul>
      <li>{ADDRESS}</li>
      {config.phone && <li>Phone: <a className="red" href={telUrl}>{config.phone}</a></li>}
      {mailUrl && <li>Email: <a className="red" href={mailUrl}>{config.email}</a></li>}
      <li>Or use our <Link className="red" to="/contact">contact page</Link></li>
    </ul>
  );
}

export function Privacy() {
  usePageMeta('Privacy Policy', 'How Zed Plus KENNEL collects, uses and protects your personal information.');
  return (
    <LegalPage title="Privacy Policy">
      <p>This policy explains what information Zed Plus KENNEL (“we”, “us”) collects when you use this website, why we collect it and the choices you have.</p>

      <h3>1. Information we collect</h3>
      <ul>
        <li><b>Account:</b> your name, email address and, if you give it, your phone number. If you create a password, we store only a secure hash of it, never the password itself.</li>
        <li><b>Google sign-in:</b> if you choose “Continue with Google”, we receive your name, email address, profile picture and Google account ID. We do not receive your Google password or access your Gmail, contacts or files.</li>
        <li><b>Enquiries:</b> the details you enter in the enquiry form, such as your name, phone number, location, breed or service of interest, your dog's age, your experience and your goals.</li>
        <li><b>Purchases:</b> the course, amount, date, order ID and payment ID. Payments are processed by Razorpay; we do not store your card, UPI or bank details.</li>
        <li><b>Security:</b> IP address and email used in failed login attempts, kept temporarily to block repeated wrong attempts.</li>
      </ul>

      <h3>2. How we use it</h3>
      <ul>
        <li>To create your account and keep you logged in</li>
        <li>To process purchases and give you access to your courses</li>
        <li>To reply to enquiries and provide support</li>
        <li>To protect the website from misuse and meet legal obligations</li>
      </ul>
      <p>We do not sell your personal information. We use information received from Google only to sign you in and manage your account.</p>

      <h3>3. Cookies and browser storage</h3>
      <p>We use a login cookie to keep you signed in, and browser storage to remember your light or dark theme. The third-party services below may set their own cookies.</p>

      <h3>4. Services we work with</h3>
      <p>Information is shared only as needed to run the website, or where the law requires it. These services handle information under their own privacy policies:</p>
      <ul>
        <li><b>Razorpay</b> for payments; it receives your name, email, phone number and order details</li>
        <li><b>Brevo</b> to send password reset emails; it receives your email address</li>
        <li><b>Google</b> for sign-in, fonts, maps and YouTube videos</li>
        <li><b>Vimeo</b>, where a lesson video is hosted there</li>
        <li><b>WhatsApp</b>, if you choose to message us there</li>
        <li><b>Hosting and database providers</b> that run the website and store its data, which may be on servers outside India</li>
      </ul>

      <h3>5. How long we keep it</h3>
      <p>We keep account and purchase information while your account is active, and enquiries for as long as needed to deal with them. Some payment records may be kept longer where the law requires it.</p>

      <h3>6. Your choices</h3>
      <p>You can ask us to show, correct or delete your personal information, or withdraw your consent, using the contact details below. Deleting your account also ends access to your purchased courses. You can also remove this website's access from your Google Account settings at any time.</p>

      <h3>7. Security</h3>
      <p>We take reasonable steps to protect your information, but no website can guarantee complete security.</p>

      <h3>8. Children</h3>
      <p>Accounts and purchases are meant for people aged 18 or over. A parent or guardian should contact us if they believe a child has given us personal information.</p>

      <h3>9. Changes to this policy</h3>
      <p>We may update this policy. The latest version and its date will always be on this page.</p>

      <h3>10. Contact</h3>
      <p>For any privacy question, request or complaint:</p>
      <LegalContact />
    </LegalPage>
  );
}

export function Terms() {
  usePageMeta('Terms of Service', 'Terms for using the Zed Plus KENNEL website, accounts and online courses.');
  return (
    <LegalPage title="Terms of Service">
      <p>These terms apply when you use the Zed Plus KENNEL website, create an account or buy a course. By doing so, you agree to them. If you do not agree, please do not use the website.</p>

      <h3>1. Your account</h3>
      <ul>
        <li>You must be 18 or over to create an account or make a purchase, or have a parent or guardian do it for you.</li>
        <li>Give correct information and keep your login details private.</li>
        <li>Tell us promptly if you think someone else is using your account.</li>
      </ul>

      <h3>2. Course access</h3>
      <p>Buying a course gives one person personal, non-transferable access to its lessons. You may not share login details or video links, or copy, download, record, resell or publicly show the lessons without our written permission.</p>

      <h3>3. Prices and payments</h3>
      <p>Prices are shown in Indian Rupees (₹). Payments are processed by Razorpay, and course access opens once the payment is verified. If money is deducted but the course does not open, contact us with your payment ID.</p>

      <h3>4. Refunds</h3>
      <p>For a refund request or payment problem, contact us with your registered email and payment ID. Please ask us any questions about a course before buying it. Nothing in these terms limits your rights under applicable consumer law.</p>

      <h3>5. Puppies and training services</h3>
      <p>Information on this website about puppies, breeding and training is not a confirmed booking or offer of sale. Availability, price and conditions are agreed with you directly.</p>

      <h3>6. Training advice and safety</h3>
      <p>Course content is educational and does not replace a veterinarian or hands-on professional help. Results differ between dogs and handlers, and we do not guarantee a particular result. You are responsible for handling your dog safely and lawfully. Work with a qualified trainer for dogs showing serious behaviour problems.</p>

      <h3>7. Our content</h3>
      <p>The text, photos, videos, logo and course material on this website belong to Zed Plus KENNEL or are used with permission. You may not reuse them without written permission.</p>

      <h3>8. Fair use of the website</h3>
      <p>Do not try to break into the website, disrupt it, bypass course payment or use it for anything unlawful. We may suspend or close an account that seriously breaks these terms.</p>

      <h3>9. Third-party services</h3>
      <p>The website uses or links to services such as Razorpay, Google, YouTube and WhatsApp. Their own terms apply, and we are not responsible for their services.</p>

      <h3>10. Availability and liability</h3>
      <p>We try to keep the website and courses available but cannot promise uninterrupted access. To the extent the law allows, we are not responsible for indirect losses from using the website or course content.</p>

      <h3>11. Privacy</h3>
      <p>Our <Link className="red" to="/privacy">Privacy Policy</Link> explains how we handle your information.</p>

      <h3>12. Changes and governing law</h3>
      <p>We may update these terms; the latest version and its date will be on this page. These terms are governed by the laws of India.</p>

      <h3>13. Contact</h3>
      <LegalContact />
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
