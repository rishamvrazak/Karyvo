import { supabase, isSupabaseConfigured, isSupabaseRequired, SUPABASE_MISCONFIG_MESSAGE } from './supabaseClient'

export const API_BASE = (import.meta.env.VITE_API_BASE || 'http://localhost:5000').replace(/\/$/, '')
const TOKEN_KEY = 'resumeai_auth_token'

export function getAuthRedirectUrl() {
  if (typeof window === 'undefined') return undefined
  return `${window.location.origin}/`
}

export async function consumeAuthCallback() {
  if (!isSupabaseConfigured || typeof window === 'undefined') return { status: 'none' }

  const url = new URL(window.location.href)
  const hashParams = new URLSearchParams(url.hash.startsWith('#') ? url.hash.slice(1) : url.hash)
  const searchParams = url.searchParams
  const errorDescription = searchParams.get('error_description') || hashParams.get('error_description')
  const errorCode = searchParams.get('error_code') || hashParams.get('error_code')
  const error = searchParams.get('error') || hashParams.get('error')
  const code = searchParams.get('code')
  const type = searchParams.get('type') || hashParams.get('type')

  const cleanUrl = () => {
    window.history.replaceState({}, document.title, `${url.origin}${url.pathname}`)
  }

  const hasAuthCallbackParams = Boolean(
    code ||
      type ||
      error ||
      errorDescription ||
      errorCode ||
      hashParams.get('access_token') ||
      hashParams.get('refresh_token')
  )
  if (!hasAuthCallbackParams) return { status: 'none' }

  if (error || errorDescription || errorCode) {
    cleanUrl()
    const message = (errorDescription || error || 'Authentication failed.').replace(/\+/g, ' ')
    const lower = message.toLowerCase()
    if (lower.includes('expired') || lower.includes('invalid')) {
      return { status: 'error', flow: 'auth_callback', message: 'This authentication link is invalid, expired, or has already been used. Please try again.' }
    }
    return { status: 'error', flow: 'auth_callback', message }
  }

  const emailVerificationTypes = new Set(['signup', 'email_confirmation', 'invite', 'magiclink', 'recovery', 'email_change'])
  const isEmailVerificationFlow = emailVerificationTypes.has(type || '')

  const getSessionSafe = async () => {
    const { data } = await supabase.auth.getSession()
    return data?.session || null
  }

  if (code) {
    // Supabase may auto-detect and exchange PKCE codes when detectSessionInUrl is enabled.
    const existingSession = await getSessionSafe()
    if (existingSession) {
      cleanUrl()
      if (isEmailVerificationFlow) {
        return { status: 'verified', flow: 'email_verification', message: 'Email verified successfully. You can now continue.' }
      }
      return { status: 'signed_in', flow: 'oauth', message: 'Signed in successfully.' }
    }

    const { data: exchangeData, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
    cleanUrl()
    if (exchangeError) {
      const sessionAfterError = await getSessionSafe()
      if (sessionAfterError) {
        if (isEmailVerificationFlow) {
          return { status: 'verified', flow: 'email_verification', message: 'Email verified successfully. You can now continue.' }
        }
        return { status: 'signed_in', flow: 'oauth', message: 'Signed in successfully.' }
      }
      const lower = (exchangeError.message || '').toLowerCase()
      if (lower.includes('expired') || lower.includes('invalid')) {
        return { status: 'error', flow: 'auth_callback', message: 'This authentication link is invalid, expired, or has already been used. Please try again.' }
      }
      return { status: 'error', flow: 'auth_callback', message: exchangeError.message || 'Could not complete sign-in.' }
    }

    const provider = exchangeData?.session?.user?.app_metadata?.provider
    const providers = exchangeData?.session?.user?.app_metadata?.providers
    const isOAuthProvider =
      (provider && provider !== 'email') ||
      (Array.isArray(providers) && providers.some((p) => p && p !== 'email'))
    if (isOAuthProvider && !isEmailVerificationFlow) {
      return { status: 'signed_in', flow: 'oauth', message: 'Signed in successfully.' }
    }

    return { status: 'verified', flow: 'email_verification', message: 'Email verified successfully. You can now continue.' }
  }

  if (isEmailVerificationFlow || hashParams.get('access_token') || hashParams.get('refresh_token')) {
    // Supabase client may auto-detect session from URL hash; give it a moment.
    const session = await getSessionSafe()
    cleanUrl()
    if (session) {
      if (isEmailVerificationFlow) {
        return { status: 'verified', flow: 'email_verification', message: 'Email verified successfully. You can now continue.' }
      }
      return { status: 'signed_in', flow: 'oauth', message: 'Signed in successfully.' }
    }
    if (isEmailVerificationFlow) {
      return { status: 'verified', flow: 'email_verification', message: 'Email verified successfully. You can now sign in.' }
    }
    return { status: 'signed_in', flow: 'oauth', message: 'Signed in successfully.' }
  }

  return { status: 'none' }
}

function assertSupabaseConfiguredForProd() {
  if (isSupabaseRequired && !isSupabaseConfigured) {
    throw new Error(SUPABASE_MISCONFIG_MESSAGE)
  }
}

function getToken() {
  if (isSupabaseRequired) return null
  return localStorage.getItem(TOKEN_KEY)
}

function setToken(token) {
  if (isSupabaseRequired) return
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

async function apiFetch(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || 'Request failed.')
  }
  return data
}

function mapUser(user) {
  if (!user) return null
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
  }
}

// ---------------------------------------------------------------------------
// Auth Service
// ---------------------------------------------------------------------------
export async function getCurrentUser() {
  assertSupabaseConfiguredForProd()
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.getUser()
    if (error || !data?.user) return null
    return mapUser(data.user)
  }

  if (!getToken()) return null
  try {
    const data = await apiFetch('/api/auth/me')
    return data.user
  } catch {
    setToken(null)
    return null
  }
}

function normalizeAuthError(error, fallback) {
  const message = error?.message || fallback
  const lower = message.toLowerCase()
  if (lower.includes('email not confirmed')) {
    return 'Your email address has not been verified yet. Please check your inbox for the verification link, or resend the verification email.'
  }
  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password.'
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists. Try signing in or resend the verification email.'
  }
  if (lower.includes('expired') && lower.includes('link')) {
    return 'This verification link is invalid or has expired. Please request a new verification email.'
  }
  return message
}

export async function signUp({ email, password, name }) {
  assertSupabaseConfiguredForProd()
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { name },
        emailRedirectTo: getAuthRedirectUrl(),
      },
    })
    if (error) throw new Error(normalizeAuthError(error, 'Could not create your account.'))

    // Email confirmation enabled: session may be null until the user confirms.
    if (!data.session) {
      return {
        user: null,
        requiresEmailConfirmation: true,
        email: data.user?.email || cleanEmail,
        message: 'Verification email sent! Please check your inbox to verify your email address.',
      }
    }

    return {
      user: mapUser(data.user),
      requiresEmailConfirmation: false,
    }
  }

  const data = await apiFetch('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email: cleanEmail, password, name }),
  })
  setToken(data.token)
  return { user: data.user, requiresEmailConfirmation: false }
}

export async function resendSignupConfirmation(email) {
  assertSupabaseConfiguredForProd()
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  if (!cleanEmail) throw new Error('Enter your email address to resend the verification email.')
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: cleanEmail,
      options: { emailRedirectTo: getAuthRedirectUrl() },
    })
    if (error) throw new Error(normalizeAuthError(error, 'Could not resend the verification email.'))
    return { message: 'Verification email sent! Please check your inbox to verify your email address.' }
  }
  return { message: 'Email verification is managed by Supabase in production. Local development accounts do not require email confirmation.' }
}

export async function login({ email, password }) {
  assertSupabaseConfiguredForProd()
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password })
    if (error) throw new Error(normalizeAuthError(error, 'Could not sign in.'))
    return mapUser(data.user)
  }

  const data = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: cleanEmail, password }),
  })
  setToken(data.token)
  return data.user
}

export async function signInWithGoogle() {
  assertSupabaseConfiguredForProd()
  if (!isSupabaseConfigured) {
    throw new Error('Google sign-in requires Supabase to be configured.')
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: getAuthRedirectUrl(),
    },
  })
  if (error) throw new Error(normalizeAuthError(error, 'Could not start Google sign-in.'))
}

export async function logout() {
  assertSupabaseConfiguredForProd()
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(error.message)
    return
  }

  try {
    if (getToken()) {
      await apiFetch('/api/auth/logout', { method: 'POST' })
    }
  } finally {
    setToken(null)
  }
}

// ---------------------------------------------------------------------------
// Cloud Resume Storage & Shareable Links
// ---------------------------------------------------------------------------
export async function fetchCloudResumes(userId) {
  assertSupabaseConfiguredForProd()
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
    if (error) throw new Error(error.message)
    return (data || []).map((row) => ({
      id: row.id,
      name: row.name,
      resume: row.resume,
      template: row.template,
      sectionOrder: row.section_order,
      isShared: row.is_shared,
      shareId: row.share_id,
      createdAt: new Date(row.created_at).getTime(),
      updatedAt: new Date(row.updated_at).getTime(),
    }))
  }

  const data = await apiFetch('/api/resumes')
  return data.resumes || []
}

export async function upsertCloudResume(userId, item) {
  assertSupabaseConfiguredForProd()
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('resumes').upsert({
      id: item.id,
      user_id: userId,
      name: item.name,
      resume: item.resume,
      template: item.template,
      section_order: item.sectionOrder,
      updated_at: new Date().toISOString(),
    })
    if (error) throw new Error(error.message)
    return item
  }

  const data = await apiFetch(`/api/resumes/${encodeURIComponent(item.id)}`, {
    method: 'PUT',
    body: JSON.stringify({
      name: item.name,
      resume: item.resume,
      template: item.template,
      sectionOrder: item.sectionOrder,
    }),
  })
  return data.item
}

export async function deleteCloudResume(id) {
  assertSupabaseConfiguredForProd()
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('resumes').delete().eq('id', id)
    if (error) throw new Error(error.message)
    return
  }

  await apiFetch(`/api/resumes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export async function toggleResumeShare(id, enabled) {
  assertSupabaseConfiguredForProd()
  if (isSupabaseConfigured) {
    const shareId = enabled ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : null
    const { data, error } = await supabase
      .from('resumes')
      .update({
        is_shared: enabled,
        share_id: enabled ? shareId : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('is_shared, share_id')
      .single()
    if (error) throw new Error(error.message)
    return { isShared: data.is_shared, shareId: data.share_id }
  }

  return apiFetch(`/api/resumes/${encodeURIComponent(id)}/share`, {
    method: 'POST',
    body: JSON.stringify({ enabled }),
  })
}

export async function fetchSharedResume(shareId) {
  assertSupabaseConfiguredForProd()
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('resumes')
      .select('name, resume, template, section_order, updated_at')
      .eq('share_id', shareId)
      .eq('is_shared', true)
      .single()
    if (error || !data) {
      throw new Error('This shared resume link is invalid or has been revoked.')
    }
    return {
      name: data.name,
      resume: data.resume,
      template: data.template,
      sectionOrder: data.section_order,
      updatedAt: new Date(data.updated_at).getTime(),
    }
  }

  return apiFetch(`/api/share/${encodeURIComponent(shareId)}`)
}

export async function deleteOwnAccount() {
  assertSupabaseConfiguredForProd()
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Account deletion is only available for Supabase-backed accounts.')
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
  if (sessionError || !sessionData?.session?.access_token) {
    throw new Error('Please sign in again before deleting your account.')
  }
  const token = sessionData.session.access_token

  const response = await fetch(`${API_BASE}/api/account/delete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(payload.error || 'Could not delete account.')
  }

  try { await supabase.auth.signOut() } catch { /* ignore */ }
  return { ok: true }
}

