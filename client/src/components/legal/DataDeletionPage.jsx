import LegalPageLayout from './LegalPageLayout'
import { LEGAL_LAST_UPDATED, CONTACT_EMAIL, SITE_NAME } from '../../content/legalContent'

export default function DataDeletionPage() {
  return (
    <LegalPageLayout
      title="Data Deletion & Account Requests"
      updated={LEGAL_LAST_UPDATED}
      summary={`How to delete resume data, revoke public links, and request account or personal-data deletion for ${SITE_NAME}.`}
    >
      <section>
        <h2>1. Delete individual resumes (self-serve)</h2>
        <p>If you are signed in, open <strong>My resumes</strong> in the editor and use <strong>Delete</strong> on the resume you want to remove. This deletes that resume record from the active database (subject to normal backup retention).</p>
      </section>
      <section>
        <h2>2. Revoke public share links (self-serve)</h2>
        <p>Open the resume's <strong>Share</strong> dialog and select <strong>Revoke Link</strong>. Revoking disables public access and removes the active share ID. Anyone using the old link should no longer be able to view the resume.</p>
      </section>
      <section>
        <h2>3. Delete local browser data</h2>
        <p>If you used local-development fallback mode, resume drafts may be stored in your browser's localStorage. You can remove them by clearing site data in your browser settings. This only affects the current browser/device.</p>
      </section>
      <section>
        <h2>4. In-app account deletion (if enabled)</h2>
        <p>If account deletion has been configured on the server, signed-in users can use <strong>My resumes → Account &amp; data controls → Delete account</strong>. The app verifies your Supabase session, deletes resume records, then deletes the Auth account server-side. If it is not configured, the app will show an error; use the manual request process below.</p>
      </section>
      <section>
        <h2>5. Request account deletion manually</h2>
        <p>To request deletion of your account and associated cloud resume data, email <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Karyvo account deletion request')}`}>{CONTACT_EMAIL}</a> from the email address associated with your account. Include:</p>
        <ul>
          <li>Subject: "Karyvo account deletion request"</li>
          <li>Your account email address</li>
          <li>Whether you signed in with email/password or Google</li>
          <li>Any relevant details to locate the account (if different contact email is used)</li>
        </ul>
        <p>For security, we may ask you to verify ownership before processing the request. We will delete or anonymize account and associated resume data from active systems where technically feasible, unless retention is required for legal, security, fraud-prevention, or backup integrity reasons.</p>
      </section>
      <section>
        <h2>6. Access/correction requests</h2>
        <p>You can request access to or correction of personal data by emailing <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Karyvo privacy request')}`}>{CONTACT_EMAIL}</a>. We may need to verify your identity.</p>
      </section>
      <section>
        <h2>7. Timing and backups</h2>
        <p>We aim to handle verified deletion requests promptly. Active-system deletion and backup/log expiry may occur on different schedules. Public share links should stop working immediately after revocation or resume deletion in active systems.</p>
      </section>
    </LegalPageLayout>
  )
}
