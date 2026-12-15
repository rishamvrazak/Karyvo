import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import OpenAI from 'openai'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

dotenv.config()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.join(__dirname, 'db.json')

const app = express()
const PORT = process.env.PORT || 5000
const ENABLE_LOCAL_STORE = process.env.ENABLE_LOCAL_STORE === 'true'
const VERCEL_PROJECT_SLUG = process.env.VERCEL_PROJECT_SLUG || 'karyvo'
const ALLOW_VERCEL_PREVIEWS = process.env.ALLOW_VERCEL_PREVIEWS === 'true'

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
})

function parseAllowedOrigins() {
  const values = [process.env.CLIENT_ORIGIN, process.env.CLIENT_ORIGINS]
    .filter(Boolean)
    .flatMap((value) => value.split(','))
    .map((value) => value.trim().replace(/\/$/, ''))
    .filter(Boolean)
  return new Set(values)
}

const allowedOrigins = parseAllowedOrigins()
if (allowedOrigins.size === 0) {
  allowedOrigins.add('http://localhost:5173')
}
const vercelPreviewPattern = new RegExp(`^https://${VERCEL_PROJECT_SLUG}(?:-[a-z0-9-]+)?\\.vercel\\.app$`)

function isAllowedOrigin(origin) {
  if (!origin) return true
  const normalized = origin.replace(/\/$/, '')
  if (allowedOrigins.has(normalized)) return true
  if (ALLOW_VERCEL_PREVIEWS && vercelPreviewPattern.test(normalized)) return true
  return false
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true)
      }
      return callback(new Error('Not allowed by CORS'))
    },
  })
)
app.use(express.json({ limit: '2mb' }))

// ---------------------------------------------------------------------------
// Lightweight JSON store for local Auth, Cloud Sync & Shareable Links
// (Local development only when ENABLE_LOCAL_STORE=true.)
// ---------------------------------------------------------------------------
function localStoreDisabled(_req, res) {
  return res.status(404).json({ error: 'Local JSON storage routes are disabled on this server.' })
}

function ensureLocalStore(req, res, next) {
  if (!ENABLE_LOCAL_STORE) return localStoreDisabled(req, res)
  return next()
}

function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return { users: [], sessions: {}, resumes: [] }
    }
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'))
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
      resumes: Array.isArray(parsed.resumes) ? parsed.resumes : [],
    }
  } catch {
    return { users: [], sessions: {}, resumes: [] }
  }
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8')
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

function verifyPassword(password, stored) {
  const [salt, key] = (stored || '').split(':')
  if (!salt || !key) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const keyBuf = Buffer.from(key, 'hex')
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf)
}

function requireAuth(req, res, next) {
  if (!ENABLE_LOCAL_STORE) return localStoreDisabled(req, res)
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' })
  }
  const db = readDb()
  const userId = db.sessions[token]
  const user = db.users.find((u) => u.id === userId)
  if (!user) {
    return res.status(401).json({ error: 'Invalid or expired session.' })
  }
  req.user = user
  req.token = token
  next()
}

app.get('/', (_req, res) => {
  res.send('Karyvo API is running!')
})

// ---------------------------------------------------------------------------
// AI Enhancement (Groq)
// ---------------------------------------------------------------------------
app.post('/api/enhance', async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({ error: 'AI enhancement is not configured on the server.' })
    }

    const { text, type } = req.body

    if (typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Please provide text to improve.' })
    }

    if (text.length > 5000) {
      return res.status(400).json({ error: 'Text must be under 5000 characters.' })
    }

    if (!['summary', 'experience'].includes(type)) {
      return res.status(400).json({ error: 'Invalid enhancement type.' })
    }

    const prompt =
      type === 'summary'
        ? 'Rewrite this resume professional summary to be clear, concise, and professional. Preserve all facts. Never invent qualifications or experience.'
        : 'Rewrite this resume experience description into strong, professional resume bullet points. Preserve all facts and do not invent achievements, metrics, or skills.'

    const response = await client.chat.completions.create({
      model: 'openai/gpt-oss-120b',
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: text },
      ],
    })

    const improvedText = response.choices[0].message.content
    res.json({ improvedText })
  } catch (error) {
    console.error('Enhancement error:', error.message)
    res.status(500).json({
      error: 'Unable to enhance text. Check your API configuration and billing.',
    })
  }
})

// ---------------------------------------------------------------------------
// Local-dev Auth/Storage Routes (disabled in production)
// ---------------------------------------------------------------------------
app.post('/api/auth/signup', ensureLocalStore, (req, res) => {
  const { email, password, name } = req.body || {}
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' })
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' })
  }

  const db = readDb()
  if (db.users.some((u) => u.email === cleanEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' })
  }

  const user = {
    id: `user-${crypto.randomUUID()}`,
    email: cleanEmail,
    name: typeof name === 'string' && name.trim() ? name.trim() : cleanEmail.split('@')[0],
    passwordHash: hashPassword(password),
    createdAt: Date.now(),
  }

  const token = crypto.randomBytes(32).toString('hex')
  db.users.push(user)
  db.sessions[token] = user.id
  writeDb(db)

  res.status(201).json({
    token,
    user: { id: user.id, email: user.email, name: user.name },
  })
})

app.post('/api/auth/login', ensureLocalStore, (req, res) => {
  const { email, password } = req.body || {}
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

  const db = readDb()
  const user = db.users.find((u) => u.email === cleanEmail)
  if (!user || !verifyPassword(password || '', user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' })
  }

  const token = crypto.randomBytes(32).toString('hex')
  db.sessions[token] = user.id
  writeDb(db)

  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name },
  })
})

app.post('/api/auth/logout', requireAuth, (req, res) => {
  const db = readDb()
  delete db.sessions[req.token]
  writeDb(db)
  res.json({ ok: true })
})

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({
    user: { id: req.user.id, email: req.user.email, name: req.user.name },
  })
})

// ---------------------------------------------------------------------------
// Cloud Resume CRUD & Sharing Routes (local-dev fallback only)
// ---------------------------------------------------------------------------
app.get('/api/resumes', requireAuth, (req, res) => {
  const db = readDb()
  const list = db.resumes
    .filter((r) => r.userId === req.user.id)
    .sort((a, b) => b.updatedAt - a.updatedAt)
  res.json({ resumes: list })
})

app.put('/api/resumes/:id', requireAuth, (req, res) => {
  const { id } = req.params
  const { name, resume, template, sectionOrder } = req.body || {}
  if (!resume || typeof resume !== 'object') {
    return res.status(400).json({ error: 'Invalid resume payload.' })
  }

  const db = readDb()
  const existingIndex = db.resumes.findIndex((r) => r.id === id)
  const now = Date.now()

  if (existingIndex !== -1) {
    const existing = db.resumes[existingIndex]
    if (existing.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied.' })
    }
    const updated = {
      ...existing,
      name: typeof name === 'string' && name.trim() ? name.trim() : 'Untitled Resume',
      resume,
      template: template || existing.template || 'modern',
      sectionOrder: Array.isArray(sectionOrder) ? sectionOrder : existing.sectionOrder,
      updatedAt: now,
    }
    db.resumes[existingIndex] = updated
    writeDb(db)
    return res.json({ item: updated })
  }

  const created = {
    id,
    userId: req.user.id,
    name: typeof name === 'string' && name.trim() ? name.trim() : 'Untitled Resume',
    resume,
    template: template || 'modern',
    sectionOrder: Array.isArray(sectionOrder) ? sectionOrder : [],
    isShared: false,
    shareId: null,
    createdAt: now,
    updatedAt: now,
  }
  db.resumes.push(created)
  writeDb(db)
  res.status(201).json({ item: created })
})

app.delete('/api/resumes/:id', requireAuth, (req, res) => {
  const { id } = req.params
  const db = readDb()
  const target = db.resumes.find((r) => r.id === id)
  if (!target) {
    return res.status(404).json({ error: 'Resume not found.' })
  }
  if (target.userId !== req.user.id) {
    return res.status(403).json({ error: 'Access denied.' })
  }
  db.resumes = db.resumes.filter((r) => r.id !== id)
  writeDb(db)
  res.json({ ok: true })
})

app.post('/api/resumes/:id/share', requireAuth, (req, res) => {
  const { id } = req.params
  const { enabled } = req.body || {}
  const db = readDb()
  const index = db.resumes.findIndex((r) => r.id === id)
  if (index === -1) {
    return res.status(404).json({ error: 'Resume not found. Please save it first.' })
  }
  if (db.resumes[index].userId !== req.user.id) {
    return res.status(403).json({ error: 'Access denied.' })
  }

  const isShared = Boolean(enabled)
  const shareId = isShared
    ? db.resumes[index].shareId || crypto.randomBytes(8).toString('hex')
    : null

  db.resumes[index] = {
    ...db.resumes[index],
    isShared,
    shareId,
    updatedAt: Date.now(),
  }
  writeDb(db)

  res.json({
    isShared,
    shareId,
  })
})

app.get('/api/share/:shareId', ensureLocalStore, (req, res) => {
  const { shareId } = req.params
  const db = readDb()
  const found = db.resumes.find((r) => r.isShared && r.shareId === shareId)
  if (!found) {
    return res.status(404).json({ error: 'This shared resume link is invalid or has been revoked.' })
  }

  res.json({
    name: found.name,
    resume: found.resume,
    template: found.template,
    sectionOrder: found.sectionOrder,
    updatedAt: found.updatedAt,
  })
})

app.listen(PORT, () => {
  console.log(`ResumeAI API running at http://localhost:${PORT}`)
})
