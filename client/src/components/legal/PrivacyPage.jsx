import LegalPageLayout from './LegalPageLayout'
import { LEGAL_LAST_UPDATED, CONTACT_EMAIL, OPERATOR_NAME, SITE_NAME, API_URL } from '../../content/legalContent'

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      updated={LEGAL_LAST_UPDATED}
      summary={`This policy explains what personal information ${SITE_NAME} collects, how it is used, where it is stored, and the choices available to you.`}
    >
      <section>
        <h2>1. Who operates Karyvo</h2>
        <p>{SITE_NAME} is operated by {OPERATOR_NAME} (individual operator), India. Privacy contact: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      </section>
      <section>
        <h2>2. Information we collect</h2>
        <h3>Account information</h3>
        <ul>
          <li>Name (if provided), email address, and password-based authentication data handled by Supabase Auth.</li>
          <li>If you use Google sign-in, Supabase/Google provide account identifiers and profile information made available through OAuth (such as email and name/profile metadata, depending on your Google account settings).</li>
        </ul>
        <h3>Resume and content data</h3>
        <ul>
          <li>Resume fields you enter (name, role, contact details, summary, skills, education, experience, projects, certifications, languages, achievements, volunteering, interests, custom sections).</li>
          <li>Profile photo you upload (processed in your browser and stored as image data in the resume record when you save).</li>
          <li>PDF files you choose to import are processed in your browser to extract text; the selected PDF is not uploaded to the Karyvo backend by the current import feature.</li>
        </ul>
        <h3>AI enhancement inputs</h3>
        <p>When you click AI enhancement, the specific text you submit (summary or experience text) is sent to the Karyvo API ({API_URL}) and then to Groq for processing. Do not submit sensitive personal data you do not want processed for this purpose.</p>
        <h3>Technical and usage data</h3>
        <ul>
          <li>Basic technical data required to operate the service (such as IP address, browser/device information, and request logs) may be processed by hosting, CDN, and infrastructure providers.</li>
          <li>Karyvo does not currently implement its own analytics or advertising trackers in the application code.</li>
        </ul>
      </section>
      <section>
        <h2>3. How we use information</h2>
        <ul>
          <li>To create and manage your account and authenticate you.</li>
          <li>To save, sync, display, export, and share resumes you request.</li>
          <li>To provide AI text enhancement when you request it.</li>
          <li>To secure the service, prevent abuse, debug issues, and respond to support requests.</li>
          <li>To comply with legal obligations and enforce our terms.</li>
        </ul>
      </section>
      <section>
        <h2>4. Where data is stored and who processes it</h2>
        <ul>
          <li><strong>Supabase:</strong> authentication and cloud resume storage (database). Resume records are associated with your user ID. Public share links expose only resumes you explicitly mark as shared.</li>
          <li><strong>Groq:</strong> processes AI enhancement text submitted through the API.</li>
          <li><strong>Cloudflare/hosting providers:</strong> serve the frontend and API.</li>
          <li><strong>Google:</strong> OAuth provider if you choose Google sign-in.</li>
          <li><strong>Your browser:</strong> local/session storage is used for limited functionality (see <a href="/cookies">Cookie & Storage Policy</a>).</li>
        </ul>
        <p>These providers may process data in countries outside India depending on their infrastructure. By using the service, you understand that such cross-border processing may occur for service delivery.</p>
      </section>
      <section>
        <h2>5. Public resume links</h2>
        <p>When sharing is enabled, a public link (`/share/&lt;id&gt;`) displays the shared resume's name, content, template, and section order to anyone with the link. Do not enable sharing for resumes containing information you do not want publicly accessible. You can revoke sharing from the editor; revocation removes public access through the app.</p>
      </section>
      <section>
        <h2>6. Security</h2>
        <p>We use reasonable technical measures including Supabase Row Level Security (RLS) policies that restrict resume access to the owning user, and public-read access only for rows explicitly marked shared. Secrets such as the Groq API key are kept server-side. No method of transmission or storage is 100% secure, and you should use a strong, unique password.</p>
      </section>
      <section>
        <h2>7. Retention and deletion</h2>
        <p>Account and resume data are retained while your account is active or as needed to provide the service. You can delete individual resumes in the app. You can request account deletion and related personal data deletion by following the <a href="/data-deletion">Data Deletion</a> page. Backups/logs may be retained for a limited period for security, disaster recovery, or legal compliance before being overwritten or deleted.</p>
      </section>
      <section>
        <h2>8. Your choices and rights</h2>
        <p>Depending on applicable law, you may request access, correction, or deletion of personal information, or withdraw consent where processing is based on consent. You can also revoke public share links and stop using AI features at any time. To make a request, contact <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
        <p>India's Digital Personal Data Protection Act, 2023 (DPDP Act) and the DPDP Rules, 2025 have a staged commencement. The DPDP Rules were notified on November 13, 2025: Rules 1, 2, and 17-21 took effect on publication; Rule 4 takes effect one year later; Rules 3, 5-16, 22, and 23 take effect eighteen months after publication. We do not claim that every DPDP provision is already in force. Where DPDP obligations apply to this service and are in force, we will handle requests in accordance with those obligations. We will also make reasonable efforts to respond to privacy requests in good faith even before specific provisions apply.</p>
      </section>
      <section>
        <h2>9. Children</h2>
        <p>{SITE_NAME} is not intended for children who are not legally permitted to use online services under applicable law. If you believe a child has provided personal data inappropriately, contact us for removal.</p>
      </section>
      <section>
        <h2>10. Changes to this policy</h2>
        <p>We may update this policy as the product or legal requirements change. The "Last updated" date indicates the latest revision.</p>
      </section>
    </LegalPageLayout>
  )
}
