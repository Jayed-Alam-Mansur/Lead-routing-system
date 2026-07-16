import type { CollectionConfig } from 'payload'

/**
 * Every form submission lands here first (source of truth), tagged
 * with its resolved territory. Google Sheets sync happens afterward;
 * if that sync fails, the record is NOT lost — it's flagged so it can
 * be retried or handled manually, and ops can always see everything
 * in /admin filtered by territory in the meantime.
 */
export const Submissions: CollectionConfig = {
  slug: 'submissions',
  admin: {
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'collegeText', 'territory', 'productInterest', 'status', 'createdAt'],
    group: 'Leads',
    description: 'All form submissions, auto-tagged with their resolved territory.',
  },
  access: {
    read: () => true,
    create: () => true, // public form submits here via /api/submit
    update: ({ req }) => Boolean(req.user), // only logged-in admins can edit
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'fullName', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', required: true },
    {
      name: 'collegeText',
      type: 'text',
      required: true,
      admin: { description: 'Raw value the user submitted, kept even if no match was found' },
    },
    { name: 'college', type: 'relationship', relationTo: 'colleges' },
    { name: 'territory', type: 'relationship', relationTo: 'local-committees' },
    {
      name: 'productInterest',
      type: 'select',
      required: true,
      options: ['Global Volunteer', 'Global Talent', 'Global Teacher', 'Partnership', 'Other'],
    },
    { name: 'message', type: 'textarea' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Synced to Sheet', value: 'synced' },
        { label: 'Sheet Sync Failed', value: 'failed_sync' },
        { label: 'Contacted', value: 'contacted' },
      ],
    },
    { name: 'sheetSyncError', type: 'text', admin: { readOnly: true } },
  ],
  timestamps: true,
}
