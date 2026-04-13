import { getPayload } from 'payload'
import config from '../src/payload.config.ts'
import fs from 'fs'
import path from 'path'

// Load .env manually
const envPath = path.resolve(process.cwd(), '.env')
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '')
  }
}

const EMAIL = 'vostan.azatyan@park-here.eu'
const NEW_PASSWORD = 'Admin123!'

const payload = await getPayload({ config })

const { docs } = await payload.find({
  collection: 'users',
  where: { email: { equals: EMAIL } },
  limit: 1,
})

if (!docs.length) {
  console.error(`No user found with email ${EMAIL}`)
  process.exit(1)
}

await payload.update({
  collection: 'users',
  id: docs[0].id,
  data: { password: NEW_PASSWORD },
})

console.log(`Password reset for ${EMAIL} -> ${NEW_PASSWORD}`)
process.exit(0)
