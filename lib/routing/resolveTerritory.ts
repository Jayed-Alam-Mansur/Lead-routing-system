import type { Payload } from 'payload'

/**
 * Normalizes strings for matching so "Kathmandu University", "kathmandu university",
 * and "Kathmandu-University" are all treated as the same college.
 */
function normalize(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '')
}

export type ResolvedRouting = {
  collegeId: string | number | null
  territoryId: string | number | null
  matched: boolean
}

/**
 * Given the raw college text a user submitted, finds the matching
 * College record (by exact name or alias) and returns its territory.
 *
 * If no match is found, returns { matched: false } — the caller is
 * responsible for routing this to the "Unmapped" queue rather than
 * dropping it or guessing.
 */
export async function resolveCollegeAndTerritory(
  payload: Payload,
  collegeInput: string
): Promise<ResolvedRouting> {
  const normalizedInput = normalize(collegeInput)

  const { docs: colleges } = await payload.find({
    collection: 'colleges',
    depth: 1, // populate the territory relationship
    limit: 2000,
  })

  const match = colleges.find((c: any) => {
    if (normalize(c.name) === normalizedInput) return true
    const aliases: Array<{ alias: string }> = c.aliases || []
    return aliases.some((a) => normalize(a.alias) === normalizedInput)
  })

  if (!match) {
    return { collegeId: null, territoryId: null, matched: false }
  }

  function extractId(value: unknown): string | number | null {
    if (value == null) return null
    if (typeof value === 'object' && 'id' in (value as any)) return (value as any).id
    return value as string | number
  }

  return {
    collegeId: extractId(match.id),
    territoryId: extractId(match.territory),
    matched: true,
  }
}
