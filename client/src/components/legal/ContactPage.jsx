import LegalPageLayout from './LegalPageLayout'
import { LEGAL_LAST_UPDATED, CONTACT_EMAIL, OPERATOR_NAME, SITE_NAME } from '../../content/legalContent'

export default function ContactPage() {
  return (
    <LegalPageLayout
      title="Contact & Grievance"
      updated={LEGAL_LAST_UPDATED}
      summary={`Contact the operator of ${SITE_NAME} for support, privacy requests, copyright notices, or complaints.`}
    >
      <section>
        <h2>Operator</h2>
        <p><strong>{OPERATOR_NAME}</strong> (individual operator, India)</p>
        <p>Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      </section>
      <section>
        <h2>What to include</h2>
        <ul>
          <li><strong>Support/bug:</strong> page URL, what you expected, what happened, and screenshots if relevant.</li>
          <li><strong>Privacy/data request:</strong> account email, request type (access/correction/deletion), and verification details.</li>
          <li><strong>Copyright/IP notice:</strong> see the <a href="/copyright">Copyright & IP Policy</a>.</li>
          <li><strong>Abuse/security:</strong> affected URL, description, and evidence/time observed.</li>
        </ul>
      </section>
      <section>
        <h2>Response expectation</h2>
        <p>Requests are handled by the operator on a reasonable-effort basis. Response times may vary depending on request volume and verification needs.</p>
      </section>
      <section>
        <h2>Important note</h2>
        <p>Do not send passwords, payment card numbers, or government ID numbers by email unless specifically requested for a verified legal process.</p>
      </section>
    </LegalPageLayout>
  )
}
