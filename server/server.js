import dotenv from 'dotenv'
import { createApp } from './app.js'
import { createLocalStore } from './localStore.js'

dotenv.config()

const PORT = process.env.PORT || 5000
const ENABLE_LOCAL_STORE = process.env.ENABLE_LOCAL_STORE === 'true'

const app = createApp({
  localStore: ENABLE_LOCAL_STORE ? createLocalStore() : null,
})

app.listen(PORT, () => {
  console.log(`Karyvo API running at http://localhost:${PORT}`)
})
