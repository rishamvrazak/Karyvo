import LegalPageLayout from './LegalPageLayout'
import { LEGAL_LAST_UPDATED, SITE_NAME } from '../../content/legalContent'

export default function CookiesPage() {
  return (
    <LegalPageLayout
      title="Cookie & Storage Policy"
      updated={LEGAL_LAST_UPDATED}
      summary={`This page explains how ${SITE_NAME} uses browser storage and similar technologies.`}
    >
      <section>
        <h2>1. What we use</h2>
        <p>{SITE_NAME} uses browser storage that is necessary for core functionality. The current codebase does not include third-party advertising cookies or analytics trackers.</p>
      </section>
      <section>
        <h2>2. Local storage</h2>
        <ul>
          <li><strong>`resumeai_saved_resumes` (localStorage):</strong> used in local/development fallback mode to keep resumes saved in your browser when Supabase is not required. In production mode with Supabase required, the app does not use this local resume cache.</li>
          <li><strong>`resumeai_auth_token` (localStorage):</strong> used only by the legacy local-development Express auth fallback when Supabase is not configured. It is not used in production Supabase mode.</li>
          <li><strong>Supabase auth storage (localStorage):</strong> Supabase's client library may store session/auth tokens in browser storage to keep you signed in. This is necessary for authenticated sessions.</li>
        </ul>
      </section>
      <section>
        <h2>3. Session storage</h2>
        <ul>
          <li><strong>`karyvo_pending_builder` (sessionStorage):</strong> temporarily stores your intent to open the builder after sign-in (selected template/example). It is cleared after use or when you sign out from the flow that sets it.</li>
        </ul>
      </section>
      <section>
        <h2>4. Cookies</h2>
        <p>The {SITE_NAME} application code itself does not set first-party marketing cookies. Essential cookies may be set by underlying services you interact with (for example, Supabase or Google during OAuth sign-in) as required for authentication and security.</p>
      </section>
      <section>
        <h2>5. Analytics and tracking</h2>
        <p>No first-party analytics SDK (such as Google Analytics, PostHog, or Sentry) is currently configured in the application source. If analytics are added in the future, this policy and the app's consent/notice experience will be updated before use.</p>
      </section>
      <section>
        <h2>6. Your controls</h2>
        <p>You can clear localStorage/sessionStorage through your browser settings. Clearing Supabase auth storage will sign you out. Blocking required storage may prevent sign-in, resume saving, or other core features from working.</p>
      </section>
    </LegalPageLayout>
  )
}
