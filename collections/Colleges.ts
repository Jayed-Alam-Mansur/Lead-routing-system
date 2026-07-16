import type { CollectionConfig } from 'payload'

/**
 * The college -> territory mapping lives here, editable in /admin.
 * Non-developers can add/update colleges and reassign territories
 * without touching code. A CSV bulk-import endpoint is included
 * below since the full mapping list is large (100+ colleges).
 */
export const Colleges: CollectionConfig = {
  slug: 'colleges',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'territory'],
    group: 'Lead Routing',
    description: 'College -> Territory mapping used to auto-route form submissions.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
      admin: { description: 'Exact college name as it will appear in the form dropdown' },
    },
    {
      name: 'aliases',
      type: 'array',
      admin: { description: 'Optional alternate spellings / abbreviations that should also match this college' },
      fields: [{ name: 'alias', type: 'text', required: true }],
    },
    {
      name: 'territory',
      type: 'relationship',
      relationTo: 'local-committees',
      admin: {
        description:
          'Leave empty if unknown yet — submissions from this college will be routed to the "Unmapped" queue for manual review instead of being lost.',
      },
    },
  ],
  endpoints: [
    {
      path: '/bulk-import',
      method: 'post',
      handler: async (req) => {
        // Expects JSON body: { rows: [{ college: string, territoryCode: string }] }
        // Designed for a small script to POST the full mapping in one call
        // once it's ready, instead of manual entry in /admin one by one.
        const payload = req.payload

        let body: any
        try {
          body = await req.json?.()
        } catch {
          return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
        }

        const rows: Array<{ college: string; territoryCode: string }> = body?.rows || []
        if (!Array.isArray(rows) || rows.length === 0) {
          return Response.json({ error: 'Expected non-empty "rows" array' }, { status: 400 })
        }

        const { docs: committees } = await payload.find({
          collection: 'local-committees',
          limit: 1000,
        })
        const codeToId = new Map(committees.map((c: any) => [c.code.toLowerCase(), c.id]))

        const results: Array<{ college: string; status: string; error?: string }> = []

        for (const row of rows) {
          let territoryId = row.territoryCode ? codeToId.get(row.territoryCode.toLowerCase()) : undefined

          // Auto-create the Local Committee if this code hasn't been seen before.
          // This is what lets an admin "add a new column" just by referencing a
          // new territory code in an import — no developer or schema change needed.
          if (row.territoryCode && !territoryId) {
            const newCommittee = await payload.create({
              collection: 'local-committees',
              data: { name: row.territoryCode, code: row.territoryCode },
            })
            territoryId = newCommittee.id
            codeToId.set(row.territoryCode.toLowerCase(), territoryId)
          }

          try {
            const { docs: existing } = await payload.find({
              collection: 'colleges',
              where: { name: { equals: row.college } },
              limit: 1,
            })

            if (existing.length > 0) {
              await payload.update({
                collection: 'colleges',
                id: existing[0].id,
                data: { territory: territoryId },
              })
              results.push({ college: row.college, status: 'updated' })
            } else {
              await payload.create({
                collection: 'colleges',
                data: { name: row.college, territory: territoryId },
              })
              results.push({ college: row.college, status: 'created' })
            }
          } catch (err: any) {
            results.push({ college: row.college, status: 'error', error: String(err.message || err) })
          }
        }

        return Response.json({ success: true, results })
      },
    },
  ],
}
