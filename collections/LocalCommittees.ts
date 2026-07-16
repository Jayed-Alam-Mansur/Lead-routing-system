import type { CollectionConfig } from 'payload'

/**
 * Represents a territory / Local Committee (e.g. KU, Kathmandu, Lalitpur).
 * This is the "bucket" that submissions get routed into.
 */
export const LocalCommittees: CollectionConfig = {
  slug: 'local-committees',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'code', 'googleSheetTabName'],
    group: 'Lead Routing',
    description: 'Territories / Local Committees that leads get routed to.',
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
      admin: { description: 'e.g. "Kathmandu University" or "Kathmandu" or "Lalitpur"' },
    },
    {
      name: 'code',
      type: 'text',
      required: true,
      unique: true,
      admin: { description: 'Short code used internally, e.g. "KU"' },
    },
    {
      name: 'googleSheetTabName',
      type: 'text',
      admin: {
        description:
          'Tab name in the shared Google Sheet where this LC\'s leads get written. Defaults to the code if left blank.',
      },
    },
    {
      name: 'contactEmail',
      type: 'email',
      admin: { description: 'Optional: who gets notified when a new lead lands here (for future email hook).' },
    },
  ],
}
