import LegalPageLayout from './LegalPageLayout'
import { LEGAL_LAST_UPDATED, CONTACT_EMAIL, OPERATOR_NAME, SITE_NAME } from '../../content/legalContent'

export default function CopyrightPage() {
  return (
    <LegalPageLayout
      title="Copyright & IP Policy"
      updated={LEGAL_LAST_UPDATED}
      summary={`This policy explains intellectual property ownership, permitted use, and how to report infringement related to ${SITE_NAME}.`}
    >
      <section>
        <h2>1. Karyvo ownership</h2>
        <p>The {SITE_NAME} name, branding, website design, UI, and original application code are owned by {OPERATOR_NAME} unless otherwise stated. Third-party open-source components remain the property of their respective owners and are licensed under their own terms.</p>
      </section>
      <section>
        <h2>2. Your resume content</h2>
        <p>You retain ownership of resume content and materials you create or upload. {SITE_NAME} does not claim ownership over your resumes. You are responsible for ensuring you have the right to use any text, images, logos, or other material you include.</p>
      </section>
      <section>
        <h2>3. Third-party assets and licences</h2>
        <p>{SITE_NAME} uses third-party libraries, fonts, and icon packages. Their licences are listed in the repository's <code>THIRD_PARTY_NOTICES.md</code> file where applicable. Do not copy third-party trademarks, fonts, or assets outside their licence terms.</p>
      </section>
      <section>
        <h2>4. Templates and output</h2>
        <p>Resume templates provided by {SITE_NAME} are intended for your personal/job-application use in creating your own resumes. You may not resell, redistribute, or clone the service's templates/design system as a competing product.</p>
      </section>
      <section>
        <h2>5. Reporting copyright concerns</h2>
        <p>If you believe content available through {SITE_NAME} infringes your copyright or other IP rights, send a notice to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with:</p>
        <ul>
          <li>Your name and contact information.</li>
          <li>Identification of the copyrighted work claimed to be infringed.</li>
          <li>The exact URL or location of the allegedly infringing material.</li>
          <li>A statement that you have a good-faith belief the use is not authorized.</li>
          <li>A statement that the information is accurate and, under penalty of law/applicable rules, that you are the rights holder or authorized to act for them.</li>
          <li>Your signature (physical or electronic).</li>
        </ul>
      </section>
      <section>
        <h2>6. Response and removal</h2>
        <p>We may remove or restrict access to content that appears infringing, unlawful, or abusive, and may suspend repeat infringers where appropriate. We may request additional information before taking action.</p>
      </section>
      <section>
        <h2>7. Counter-notice / dispute</h2>
        <p>If you believe material was removed or restricted by mistake, contact <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with your reason, the affected content/URL, and supporting evidence. We will review good-faith disputes and restore content where appropriate.</p>
      </section>
    </LegalPageLayout>
  )
}
