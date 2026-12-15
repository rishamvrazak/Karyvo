import { supabase, isSupabaseConfigured, isSupabaseRequired, SUPABASE_MISCONFIG_MESSAGE } from './supabaseClient'

export const API_BASE = (import.meta.env.VITE_API_BASE || 'http://localhost:5000').replace(/\/$/, '')
const TOKEN_KEY = 'resumeai_auth_token'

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

export async function signUp({ email, password, name }) {
  assertSupabaseConfiguredForProd()
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    })
    if (error) throw new Error(error.message)

    // Email confirmation enabled: session may be null until the user confirms.
    if (!data.session) {
      return {
        user: null,
        requiresEmailConfirmation: true,
        email: data.user?.email || email,
        message: 'Check your email to confirm your account, then sign in.',
      }
    }

    return {
      user: mapUser(data.user),
      requiresEmailConfirmation: false,
    }
  }

  const data = await apiFetch('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  })
  setToken(data.token)
  return { user: data.user, requiresEmailConfirmation: false }
}

export async function login({ email, password }) {
  assertSupabaseConfiguredForProd()
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
    return mapUser(data.user)
  }

  const data = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  setToken(data.token)
  return data.user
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
