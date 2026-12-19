import LegalPageLayout from './LegalPageLayout'
import { LEGAL_LAST_UPDATED, SITE_NAME } from '../../content/legalContent'

export default function AiDisclaimerPage() {
  return (
    <LegalPageLayout
      title="AI Usage Disclaimer"
      updated={LEGAL_LAST_UPDATED}
      summary={`${SITE_NAME} offers optional AI-assisted text refinement. This feature is meant to help with drafting, not to replace your judgment.`}
    >
      <section>
        <h2>1. How AI is used</h2>
        <p>When you use the "Improve" / AI enhancement feature, the selected text (summary or experience content) is sent to the Karyvo API and processed by Groq to generate a rewritten suggestion. The feature is only triggered by your action.</p>
      </section>
      <section>
        <h2>2. Review is required</h2>
        <ul>
          <li>AI output may be inaccurate, incomplete, generic, or inappropriate for your context.</li>
          <li>You must review, edit, and verify all AI-generated text before using it.</li>
          <li>Do not rely on AI output as professional, legal, hiring, or career advice.</li>
        </ul>
      </section>
      <section>
        <h2>3. No fabrication</h2>
        <p>You must not use AI features to invent employers, job titles, dates, degrees, certifications, metrics, awards, or other facts. The product prompt instructs the model to preserve facts, but model output can still be wrong; you remain responsible for truthfulness.</p>
      </section>
      <section>
        <h2>4. ATS scores are estimates</h2>
        <p>The ATS readiness score and keyword checks are heuristic guidance based on simple rules in the app. They are not an official ATS scan and do not guarantee interviews, recruiter responses, or job offers.</p>
      </section>
      <section>
        <h2>5. Sensitive information</h2>
        <p>Avoid submitting unnecessary sensitive personal information in AI prompts, including government IDs, financial details, health information, passwords, or confidential third-party information.</p>
      </section>
      <section>
        <h2>6. Availability</h2>
        <p>AI features depend on third-party providers and configuration. They may be unavailable, rate-limited, changed, or removed at any time.</p>
      </section>
    </LegalPageLayout>
  )
}
