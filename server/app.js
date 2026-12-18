import express from 'express'
import cors from 'cors'
import OpenAI from 'openai'

const DEFAULT_ALLOWED_ORIGINS = ['http://localhost:5173', 'https://karyvo-web.pages.dev']
const CORS_REJECTION_MESSAGE = 'Not allowed by CORS'

function parseAllowedOrigins() {
  const values = [process.env.CLIENT_ORIGIN, process.env.CLIENT_ORIGINS]
    .filter(Boolean)
    .flatMap((value) => value.split(','))
    .map((value) => value.trim().replace(/\/$/, ''))
    .filter((value) => value && value !== '*')

  const origins = new Set(DEFAULT_ALLOWED_ORIGINS)
  for (const value of values) origins.add(value)
  return origins
}

function isAllowedOrigin(origin, allowedOrigins) {
  if (!origin) return true
  const normalized = origin.replace(/\/$/, '')
  return allowedOrigins.has(normalized)
}

function localStoreDisabled(_req, res) {
  return res.status(404).json({ error: 'Local JSON storage routes are disabled on this server.' })
}

function ensureLocalStore(req, res, next) {
  const store = req.app.locals.localStore
  if (!store) return localStoreDisabled(req, res)
  return next()
}

function getEnhanceClient() {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) return null
  return new OpenAI({
    apiKey,
    baseURL: 'https://api.groq.com/openai/v1',
  })
}

export function createApp(options = {}) {
  const app = express()
  const localStore = options.localStore || null
  app.locals.localStore = localStore

  const allowedOrigins = parseAllowedOrigins()

  app.use(
    cors({
      origin(origin, callback) {
        if (isAllowedOrigin(origin, allowedOrigins)) {
          return callback(null, true)
        }
        return callback(new Error(CORS_REJECTION_MESSAGE))
      },
    })
  )
  app.use((error, _req, res, next) => {
    if (error?.message !== CORS_REJECTION_MESSAGE) return next(error)
    return res.status(403).json({ error: 'Origin not allowed by CORS.' })
  })
  app.use(express.json({ limit: '2mb' }))

  app.get('/', (_req, res) => {
    res.send('Karyvo API is running!')
  })

  // ---------------------------------------------------------------------------
  // AI Enhancement (Groq)
  // ---------------------------------------------------------------------------
  app.post('/api/enhance', async (req, res) => {
    try {
      const client = getEnhanceClient()
      if (!client) {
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

      const improvedText = response.choices?.[0]?.message?.content
      if (typeof improvedText !== 'string' || !improvedText.trim()) {
        return res.status(502).json({ error: 'AI enhancement returned an empty response.' })
      }
      res.json({ improvedText })
    } catch (error) {
      console.error('Enhancement error:', error.message)
      res.status(500).json({
        error: 'Unable to enhance text. Check your API configuration and billing.',
      })
    }
  })

  // ---------------------------------------------------------------------------
  // Local-dev Auth/Storage Routes (disabled unless a local store is provided)
  // ---------------------------------------------------------------------------
  app.post('/api/auth/signup', ensureLocalStore, (req, res) => req.app.locals.localStore.signup(req, res))
  app.post('/api/auth/login', ensureLocalStore, (req, res) => req.app.locals.localStore.login(req, res))
  app.post('/api/auth/logout', ensureLocalStore, (req, res, next) => req.app.locals.localStore.requireAuth(req, res, next), (req, res) =>
    req.app.locals.localStore.logout(req, res)
  )
  app.get('/api/auth/me', ensureLocalStore, (req, res, next) => req.app.locals.localStore.requireAuth(req, res, next), (req, res) =>
    req.app.locals.localStore.me(req, res)
  )

  app.get('/api/resumes', ensureLocalStore, (req, res, next) => req.app.locals.localStore.requireAuth(req, res, next), (req, res) =>
    req.app.locals.localStore.listResumes(req, res)
  )
  app.put('/api/resumes/:id', ensureLocalStore, (req, res, next) => req.app.locals.localStore.requireAuth(req, res, next), (req, res) =>
    req.app.locals.localStore.upsertResume(req, res)
  )
  app.delete('/api/resumes/:id', ensureLocalStore, (req, res, next) => req.app.locals.localStore.requireAuth(req, res, next), (req, res) =>
    req.app.locals.localStore.deleteResume(req, res)
  )
  app.post('/api/resumes/:id/share', ensureLocalStore, (req, res, next) => req.app.locals.localStore.requireAuth(req, res, next), (req, res) =>
    req.app.locals.localStore.shareResume(req, res)
  )
  app.get('/api/share/:shareId', ensureLocalStore, (req, res) => req.app.locals.localStore.getSharedResume(req, res))

  return app
}
