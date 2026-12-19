import { useState } from 'react'
import { X } from 'lucide-react'
import { login, signUp, resendSignupConfirmation, signInWithGoogle } from '../utils/authAndStorage'
import { isSupabaseConfigured } from '../utils/supabaseClient'

export default function AuthModal({ isOpen, onClose, onSuccess }) {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [acceptedPolicies, setAcceptedPolicies] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState('')

  if (!isOpen) return null

  async function handleSubmit(e) {
    e.preventDefault()
    if (loading || resendLoading || googleLoading) return
    setError('')
    setInfo('')
    if (mode === 'signup' && !acceptedPolicies) {
      setError('Please review and accept the Terms of Service and Privacy Policy to create an account.')
      return
    }
    setLoading(true)
    try {
      if (mode === 'signup') {
        const result = await signUp({ email, password, name })
        if (result.requiresEmailConfirmation) {
          setPendingVerificationEmail(result.email || email.trim().toLowerCase())
          setInfo(result.message || 'Verification email sent! Please check your inbox to verify your email address.')
          setMode('login')
          setPassword('')
          return
        }
        onSuccess(result.user)
        onClose()
        return
      }

      const user = await login({ email, password })
      onSuccess(user)
      onClose()
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResendVerification() {
    if (loading || resendLoading || googleLoading) return
    const targetEmail = (email || pendingVerificationEmail).trim().toLowerCase()
    if (!targetEmail) {
      setError('Enter your email address to resend the verification email.')
      return
    }
    setError('')
    setInfo('')
    setResendLoading(true)
    try {
      const result = await resendSignupConfirmation(targetEmail)
      setPendingVerificationEmail(targetEmail)
      setInfo(result.message || 'Verification email sent. Please check your inbox.')
      setMode('login')
    } catch (err) {
      setError(err.message || 'Could not resend the verification email.')
    } finally {
      setResendLoading(false)
    }
  }

  async function handleGoogleSignIn() {
    if (loading || resendLoading || googleLoading) return
    setError('')
    setInfo('')
    if (mode === 'signup' && !acceptedPolicies) {
      setError('Please review and accept the Terms of Service and Privacy Policy before continuing with Google.')
      return
    }
    setGoogleLoading(true)
    try {
      await signInWithGoogle()
      // Redirect to Google/Supabase; page will return via auth callback.
    } catch (err) {
      setError(err.message || 'Could not start Google sign-in.')
      setGoogleLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border">
        <div className="flex items-center justify-between mb-4">
          <h2 id="auth-modal-title" className="text-xl font-bold text-gray-900">
            {mode === 'login' ? 'Sign in to Karyvo' : 'Create your Karyvo account'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-700 p-1 rounded-md transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-5">
          {mode === 'login'
            ? 'Sync your resumes across sessions and manage shareable links.'
            : 'Save your resumes in the cloud and share them with a public link.'}
        </p>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm px-3.5 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-4 bg-teal-50 border border-teal-200 text-teal-800 text-sm px-3.5 py-2.5 rounded-xl">
            {info}
          </div>
        )}

        {isSupabaseConfigured && (
          <>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading || resendLoading || googleLoading}
              className="w-full border border-gray-300 bg-white text-gray-800 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition inline-flex items-center justify-center gap-2"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                <path d="M21.35 11.1H12.18v2.96h5.27c-.23 1.5-1.8 4.4-5.27 4.4-3.17 0-5.76-2.62-5.76-5.86s2.59-5.86 5.76-5.86c1.8 0 3.01.77 3.7 1.43l2.52-2.43C16.8 4.24 14.73 3.2 12.18 3.2 7.3 3.2 3.35 7.17 3.35 12s3.95 8.8 8.83 8.8c5.1 0 8.48-3.58 8.48-8.62 0-.58-.06-1.02-.14-1.48Z" />
              </svg>
              {googleLoading ? 'Redirecting to Google...' : 'Continue with Google'}
            </button>

            <div className="my-4 flex items-center gap-3">
              <div className="h-px bg-gray-200 flex-1" />
              <span className="text-xs text-gray-500">or</span>
              <div className="h-px bg-gray-200 flex-1" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                disabled={loading || resendLoading || googleLoading}
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 disabled:bg-gray-50"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              disabled={loading || resendLoading || googleLoading}
              className="w-full border rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 disabled:bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              disabled={loading || resendLoading || googleLoading}
              className="w-full border rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 disabled:bg-gray-50"
            />
          </div>

          {mode === 'signup' && (
            <label className="flex items-start gap-2.5 text-xs text-gray-600 leading-relaxed">
              <input
                type="checkbox"
                checked={acceptedPolicies}
                onChange={(e) => setAcceptedPolicies(e.target.checked)}
                disabled={loading || resendLoading || googleLoading}
                className="mt-0.5 rounded border-gray-300 text-teal-700 focus:ring-teal-700"
                required
              />
              <span>
                I agree to the <a href="/terms" target="_blank" rel="noreferrer" className="text-teal-700 underline underline-offset-2">Terms of Service</a> and <a href="/privacy" target="_blank" rel="noreferrer" className="text-teal-700 underline underline-offset-2">Privacy Policy</a>.
              </span>
            </label>
          )}

          <button
            type="submit"
            disabled={loading || resendLoading || googleLoading}
            className="w-full bg-teal-700 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-teal-800 disabled:opacity-50 transition"
          >
            {loading
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>

        {(mode === 'login' && (isSupabaseConfigured || pendingVerificationEmail)) && (
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={loading || resendLoading || googleLoading}
              className="text-sm text-teal-700 font-medium hover:underline disabled:opacity-50 disabled:no-underline"
            >
              {resendLoading ? 'Sending verification email...' : 'Resend verification email'}
            </button>
            <p className="mt-1 text-xs text-gray-500">
              Use this if you did not receive the confirmation email.
            </p>
          </div>
        )}

        <div className="mt-5 pt-4 border-t text-center text-sm text-gray-600">
          {mode === 'login' ? (
            <>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                disabled={loading || resendLoading || googleLoading}
                onClick={() => {
                  setMode('signup')
                  setError('')
                  setInfo('')
                }}
                className="text-teal-700 font-medium hover:underline disabled:opacity-50"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                disabled={loading || resendLoading || googleLoading}
                onClick={() => {
                  setMode('login')
                  setError('')
                  setInfo('')
                }}
                className="text-teal-700 font-medium hover:underline disabled:opacity-50"
              >
                Sign in
              </button>
            </>
          )}
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-gray-500 text-center">
          By using Karyvo, you can review our <a href="/privacy" target="_blank" rel="noreferrer" className="underline underline-offset-2">Privacy Policy</a> and <a href="/cookies" target="_blank" rel="noreferrer" className="underline underline-offset-2">Cookie & Storage Policy</a>.
        </p>
      </div>
    </div>
  )
}
