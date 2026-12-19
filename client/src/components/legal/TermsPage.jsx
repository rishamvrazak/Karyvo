import LegalPageLayout from './LegalPageLayout'
import { LEGAL_LAST_UPDATED, CONTACT_EMAIL, OPERATOR_NAME, SITE_NAME } from '../../content/legalContent'

export default function TermsPage() {
  return (
    <LegalPageLayout
      title="Terms of Service"
      updated={LEGAL_LAST_UPDATED}
      summary={`${SITE_NAME} is operated by ${OPERATOR_NAME} as an individual. These Terms explain the rules for using the website, editor, sharing features, and related services.`}
    >
      <section>
        <h2>1. About Karyvo</h2>
        <p>{SITE_NAME} is a web-based resume builder that lets users create, edit, import, export, and optionally share resumes. The service is currently provided free of charge. Features may change, be limited, or be discontinued over time.</p>
      </section>
      <section>
        <h2>2. Eligibility and accounts</h2>
        <ul>
          <li>You must provide accurate account information and keep your sign-in credentials secure.</li>
          <li>You are responsible for activity that happens through your account, except where caused by our failure to implement reasonable security measures.</li>
          <li>If you use Google sign-in, you must also comply with Google's applicable terms.</li>
        </ul>
      </section>
      <section>
        <h2>3. Your content and ownership</h2>
        <p>You keep ownership of the resume content, profile photos, text, and other materials you submit or create ("User Content"). By using {SITE_NAME}, you grant {OPERATOR_NAME} a limited, non-exclusive, worldwide licence to host, store, process, display, back up, and transmit your User Content only as needed to operate, secure, and provide the service you request (for example, saving drafts, generating exports, enabling share links, or processing AI enhancement requests).</p>
        <p>This licence ends when the relevant content is deleted from active systems, except where limited retention is required for security, legal, fraud-prevention, or backup purposes as described in the Privacy Policy.</p>
      </section>
      <section>
        <h2>4. Acceptable use</h2>
        <p>You must not misuse {SITE_NAME}. The <a href="/acceptable-use">Acceptable Use Policy</a> is part of these Terms.</p>
      </section>
      <section>
        <h2>5. AI features and accuracy</h2>
        <p>AI-assisted text suggestions and ATS-style checks are provided for drafting support only. They may be incomplete, inaccurate, or unsuitable for your situation. You are responsible for reviewing all output before using it. See the <a href="/ai-disclaimer">AI Usage Disclaimer</a>.</p>
      </section>
      <section>
        <h2>6. Third-party services</h2>
        <p>{SITE_NAME} relies on third-party services including Supabase (authentication/database), Groq (AI processing when you use AI enhancement), Google (if you choose Google sign-in), and hosting/CDN providers used to deliver the website and API. Your use of third-party services may also be subject to their terms and privacy practices.</p>
      </section>
      <section>
        <h2>7. Public sharing</h2>
        <p>If you enable a public share link, anyone with that link can view the shared resume content in read-only form. You are responsible for deciding whether to share a link and for revoking it when you no longer want it accessible.</p>
      </section>
      <section>
        <h2>8. Availability and changes</h2>
        <p>The service is provided on an "as available" basis. We may modify, suspend, or discontinue features, templates, AI functionality, storage, or the free plan. We will try to make reasonable efforts for important changes, but uninterrupted availability is not guaranteed.</p>
      </section>
      <section>
        <h2>9. Suspension and termination</h2>
        <p>We may suspend or restrict access if we reasonably believe it is necessary for security, to prevent abuse, to comply with law, or to enforce these Terms. You may stop using the service at any time and may request account/data deletion as described on the <a href="/data-deletion">Data Deletion</a> page.</p>
      </section>
      <section>
        <h2>10. Disclaimers and liability</h2>
        <p>To the extent permitted by applicable law, {SITE_NAME} is provided without warranties of uninterrupted operation, fitness for a particular purpose, or guaranteed hiring outcomes. Nothing in these Terms excludes liability that cannot be excluded under applicable Indian law, including liability arising from fraud, wilful misconduct, or rights that cannot lawfully be waived.</p>
        <p>To the maximum extent permitted by law, {OPERATOR_NAME} will not be liable for indirect, incidental, special, consequential, or punitive damages, or for loss of profits, data, goodwill, or employment opportunities arising from use of the service. Where liability cannot be excluded, it is limited to the amount you paid to use the specific service giving rise to the claim (currently INR 0 for free use), except where applicable law requires otherwise.</p>
      </section>
      <section>
        <h2>11. Complaints and contact</h2>
        <p>For support, legal notices, or complaints, contact: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Please include enough detail for us to identify the issue and respond.</p>
      </section>
      <section>
        <h2>12. Governing law</h2>
        <p>These Terms are governed by the laws of India. Subject to any mandatory rights or forums available to you under applicable law, courts in India will have jurisdiction over disputes arising from these Terms or the service.</p>
      </section>
      <section>
        <h2>13. Changes to these Terms</h2>
        <p>We may update these Terms when the product, legal requirements, or operational practices change. The "Last updated" date will reflect the latest version. Continued use after an update means you accept the updated Terms where permitted by law.</p>
      </section>
    </LegalPageLayout>
  )
}
