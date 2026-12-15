import { useState } from 'react'
import { X } from 'lucide-react'
import { login, signUp, resendSignupConfirmation } from '../utils/authAndStorage'
import { isSupabaseConfigured } from '../utils/supabaseClient'

export default function AuthModal({ isOpen, onClose, onSuccess }) {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState('')

  if (!isOpen) return null

  async function handleSubmit(e) {
    e.preventDefault()
    if (loading || resendLoading) return
    setError('')
    setInfo('')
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
    if (loading || resendLoading) return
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
                disabled={loading || resendLoading}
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
              disabled={loading || resendLoading}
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
              disabled={loading || resendLoading}
              className="w-full border rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 disabled:bg-gray-50"
            />
          </div>

          <button
            type="submit"
            disabled={loading || resendLoading}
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
              disabled={loading || resendLoading}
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
                disabled={loading || resendLoading}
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
                disabled={loading || resendLoading}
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
      </div>
    </div>
  )
}
