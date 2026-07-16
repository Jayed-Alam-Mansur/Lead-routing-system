import { google } from 'googleapis'

/**
 * Writes each lead to a tab named after its territory (KU, Kathmandu,
 * Lalitpur, Unmapped, etc.) inside ONE shared spreadsheet. Ops keeps
 * using the Google Sheet they already know — they just click between
 * tabs instead of scrolling through one giant unsorted list.
 *
 * Required env vars:
 *   GOOGLE_SERVICE_ACCOUNT_EMAIL
 *   GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
 *   GOOGLE_SHEETS_SPREADSHEET_ID
 *
 * Setup: create a Google Cloud service account, enable the Sheets API,
 * share the target spreadsheet with the service account's email
 * (Editor access), then put the spreadsheet ID (from its URL) in env.
 */

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID

function getAuth() {
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
}

const HEADER_ROW = [
  'Name',
  'Email',
  'Phone',
  'College (as submitted)',
  'Match Status',
  'Territory',
  'Product Interest',
  'Message',
  'Submitted At',
]

async function ensureTabExists(sheets: ReturnType<typeof google.sheets>, tabName: string) {
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID! })
  const exists = spreadsheet.data.sheets?.some((s) => s.properties?.title === tabName)

  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID!,
      requestBody: {
        requests: [{ addSheet: { properties: { title: tabName } } }],
      },
    })
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID!,
      range: `${tabName}!A1`,
      valueInputOption: 'RAW',
      requestBody: { values: [HEADER_ROW] },
    })
  }
}

export async function appendLeadRow(tabName: string, row: (string | number)[]) {
  if (!SPREADSHEET_ID) {
    throw new Error('GOOGLE_SHEETS_SPREADSHEET_ID is not set')
  }

  const auth = getAuth()
  const sheets = google.sheets({ version: 'v4', auth })

  await ensureTabExists(sheets, tabName)

  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${tabName}!A1`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  })
}
