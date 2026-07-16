import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { submissionSchema } from '@/lib/validation/submissionSchema'
import { resolveCollegeAndTerritory } from '@/lib/routing/resolveTerritory'
import { appendLeadRow } from '@/lib/googleSheets/appendToSheet'

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config })

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = submissionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 422 })
  }

  const data = parsed.data
  const { collegeId, territoryId, matched } = await resolveCollegeAndTerritory(payload, data.college)

  const submission = await payload.create({
    collection: 'submissions',
    data: {
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      collegeText: data.college,
      college: collegeId != null ? Number(collegeId) : undefined,
      territory: territoryId != null ? Number(territoryId) : undefined,
      productInterest: data.productInterest,
      message: data.message,
      status: 'new',
    },
  })

  const territoryDoc = territoryId
    ? await payload.findByID({ collection: 'local-committees', id: Number(territoryId) })
    : null

  const tabName = territoryDoc?.googleSheetTabName || territoryDoc?.code || 'Unmapped'

  // Google Sheets sync is skipped gracefully if credentials aren't configured
  // yet (e.g. local dev) — the lead is still safely stored in the database.
  if (process.env.GOOGLE_SHEETS_SPREADSHEET_ID) {
    try {
      await appendLeadRow(tabName, [
        data.fullName,
        data.email,
        data.phone,
        data.college,
        matched ? 'matched' : 'unmatched — needs mapping',
        territoryDoc?.name || 'Unmapped',
        data.productInterest,
        data.message || '',
        new Date().toISOString(),
      ])
      await payload.update({ collection: 'submissions', id: submission.id, data: { status: 'synced' } })
    } catch (err: any) {
      await payload.update({
        collection: 'submissions',
        id: submission.id,
        data: { status: 'failed_sync', sheetSyncError: String(err?.message || err) },
      })
    }
  }

  return NextResponse.json({
    success: true,
    submissionId: submission.id,
    territory: territoryDoc?.name || 'Unmapped',
  })
}
