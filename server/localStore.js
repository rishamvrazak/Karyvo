import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.join(__dirname, 'db.json')

export function localStoreDisabled(_req, res) {
  return res.status(404).json({ error: 'Local JSON storage routes are disabled on this server.' })
}

export function readDb() {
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

export function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8')
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password, stored) {
  const [salt, key] = (stored || '').split(':')
  if (!salt || !key) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const keyBuf = Buffer.from(key, 'hex')
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf)
}

export function createLocalStore() {
  function requireAuth(req, res, next) {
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

  return {
    requireAuth,

    signup(req, res) {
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
    },

    login(req, res) {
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
    },

    logout(req, res) {
      const db = readDb()
      delete db.sessions[req.token]
      writeDb(db)
      res.json({ ok: true })
    },

    me(req, res) {
      res.json({
        user: { id: req.user.id, email: req.user.email, name: req.user.name },
      })
    },

    listResumes(req, res) {
      const db = readDb()
      const list = db.resumes
        .filter((r) => r.userId === req.user.id)
        .sort((a, b) => b.updatedAt - a.updatedAt)
      res.json({ resumes: list })
    },

    upsertResume(req, res) {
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
    },

    deleteResume(req, res) {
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
    },

    shareResume(req, res) {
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
    },

    getSharedResume(req, res) {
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
    },
  }
}
