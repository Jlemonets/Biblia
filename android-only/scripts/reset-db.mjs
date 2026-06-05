import fs from 'node:fs'
import path from 'node:path'

/**
 * Cross-platform DB reset script.
 * - Requirement: backend-minimal demo data with JSON Server.
 * - Nielsen: User control & freedom -> easy reset to a known-good state.
 */

const root = process.cwd()
const seedPath = path.join(root, 'db.seed.json')
const targetPath = path.join(root, 'db.json')

if (!fs.existsSync(seedPath)) {
  console.error('Missing db.seed.json')
  process.exit(1)
}

fs.copyFileSync(seedPath, targetPath)
console.log('Reset db.json from db.seed.json')
