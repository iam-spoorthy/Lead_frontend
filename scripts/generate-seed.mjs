import { writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const count = Number(process.argv[2] ?? 50)
const outFile = process.argv[3] ?? (count > 100 ? 'seed-large.json' : 'seed.json')

const statuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST']
const sources = ['website', 'referral', 'campaign', 'cold-outreach', 'event', 'other']
const first = ['Aman', 'Priya', 'Rohan', 'Sneha', 'Vikram', 'Anjali', 'Karan', 'Meera', 'Arjun', 'Divya']
const last = ['Gupta', 'Sharma', 'Mehta', 'Patil', 'Nair', 'Reddy', 'Singh', 'Joshi', 'Kapoor', 'Menon']

const leads = Array.from({ length: count }, (_, i) => {
  const id = String(i + 1)
  const fn = first[i % first.length]
  const ln = last[(i * 3) % last.length]
  const name = `${fn} ${ln}${i > 9 ? ` ${i}` : ''}`
  const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@example.com`
  const status = statuses[i % statuses.length]
  const created = new Date(2026, 2, 1 + (i % 28), 10, 0, 0)
  const updated = new Date(created.getTime() + (i % 20) * 86400000)

  return {
    id,
    name,
    email,
    phone: i % 3 === 0 ? `+91-9${String(100000000 + i).slice(0, 9)}` : undefined,
    status,
    source: sources[i % sources.length],
    created_at: created.toISOString(),
    updated_at: updated.toISOString(),
  }
})

const output = join(__dirname, '..', outFile)
writeFileSync(output, JSON.stringify({ leads }, null, 2))
console.log(`Wrote ${count} leads to ${outFile}`)
