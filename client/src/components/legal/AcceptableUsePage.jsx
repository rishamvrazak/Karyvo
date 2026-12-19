import LegalPageLayout from './LegalPageLayout'
import { LEGAL_LAST_UPDATED, SITE_NAME } from '../../content/legalContent'

export default function AcceptableUsePage() {
  return (
    <LegalPageLayout
      title="Acceptable Use Policy"
      updated={LEGAL_LAST_UPDATED}
      summary={`Rules for safe and lawful use of ${SITE_NAME}.`}
    >
      <section>
        <h2>1. You must not</h2>
        <ul>
          <li>Use the service for unlawful, fraudulent, deceptive, or harmful activity.</li>
          <li>Upload or share content that infringes copyright, trademark, privacy, or other rights.</li>
          <li>Impersonate another person or misrepresent your identity, credentials, or affiliation.</li>
          <li>Upload malware, malicious scripts, or files intended to exploit systems or users.</li>
          <li>Attempt to access, scrape, alter, or delete another user's data or account.</li>
          <li>Probe, scan, or test vulnerabilities, bypass security/RLS, or interfere with service operation.</li>
          <li>Use automated means to abuse, overload, or extract data from the service beyond normal personal use.</li>
          <li>Use AI features to generate deceptive content intended to commit fraud or mislead in unlawful ways.</li>
        </ul>
      </section>
      <section>
        <h2>2. Content responsibility</h2>
        <p>You are responsible for the content you enter, upload, generate, or share. Keep resume content truthful and ensure you have permission to use any included material.</p>
      </section>
      <section>
        <h2>3. Enforcement</h2>
        <p>We may investigate violations and may remove content, revoke shared links, restrict features, or suspend/terminate access where reasonably necessary to protect the service, users, or legal compliance.</p>
      </section>
      <section>
        <h2>4. Reporting abuse</h2>
        <p>Report abuse, security issues, or policy violations through the <a href="/contact">Contact</a> page.</p>
      </section>
    </LegalPageLayout>
  )
}
