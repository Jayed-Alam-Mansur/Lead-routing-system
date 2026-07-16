import { getPayload } from 'payload'
import config from '@payload-config'
import mapping from '../data/college-territory-mapping.json'

/**
 * Loads the real college -> territory mapping (parsed from
 * "Map Division - College List.pdf") into the database.
 *
 * - Creates any Local Committee referenced by territoryCode that
 *   doesn't exist yet (this is what makes the system "grow" as new
 *   territories/columns are added — no code change needed, just new
 *   data referencing a new code).
 * - Creates or updates each college with its resolved territory.
 *
 * Safe to re-run any time the mapping changes.
 *
 * Run with: npm run import:mapping
 */
type Row = { college: string; territoryCode: string }

async function run() {
  const payload = await getPayload({ config })
  const rows = mapping as Row[]

  const uniqueCodes = [...new Set(rows.map((r) => r.territoryCode))]

  // The source PDF's table had a "Lumbini" column header but listed zero
  // colleges under it. We still create the committee so it shows up in
  // /admin ready to receive colleges once some are identified for it.
  if (!uniqueCodes.includes('Lumbini')) {
    uniqueCodes.push('Lumbini')
  }

  const codeToId = new Map<string, number>()

  for (const code of uniqueCodes) {
    const { docs: existing } = await payload.find({
      collection: 'local-committees',
      where: { code: { equals: code } },
      limit: 1,
    })

    if (existing.length > 0) {
      codeToId.set(code, Number(existing[0].id))
    } else {
      const created = await payload.create({
        collection: 'local-committees',
        data: { name: code, code },
      })
      codeToId.set(code, Number(created.id))
      console.log(`Created new Local Committee: ${code} (auto-created from mapping data)`)
    }
  }

  let created = 0
  let updated = 0
  let failed = 0

  for (const row of rows) {
    const territoryId = codeToId.get(row.territoryCode)
    try {
      const { docs: existing } = await payload.find({
        collection: 'colleges',
        where: { name: { equals: row.college } },
        limit: 1,
      })

      if (existing.length > 0) {
        await payload.update({ collection: 'colleges', id: existing[0].id, data: { territory: territoryId } })
        updated++
      } else {
        await payload.create({ collection: 'colleges', data: { name: row.college, territory: territoryId } })
        created++
      }
    } catch (err) {
      failed++
      console.error(`Failed: ${row.college}`, err)
    }
  }

  console.log(`\nMapping import complete: ${created} created, ${updated} updated, ${failed} failed.`)
  console.log(`Territories: ${uniqueCodes.join(', ')}`)
  process.exit(0)
}

run().catch((err) => {
  console.error('Import failed:', err)
  process.exit(1)
})
