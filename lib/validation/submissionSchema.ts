import { z } from 'zod'

/**
 * Validates incoming submissions on POST /api/submit.
 * Follows the same pattern Jayed already set up for other forms —
 * keeps types and validation rules in one place.
 */
export const submissionSchema = z.object({
  fullName: z.string().trim().min(2, 'Name is too short').max(100),
  email: z.string().trim().email('Invalid email address'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{7,15}$/, 'Invalid phone number'),
  // "college" is the raw text/value coming from the form's college
  // dropdown or autocomplete — matching against the mapping happens
  // server-side in lib/routing/resolveTerritory.ts
  college: z.string().trim().min(2, 'Please select or enter a college'),
  productInterest: z.enum(['Global Volunteer', 'Global Talent', 'Global Teacher', 'Partnership', 'Other']),
  message: z.string().trim().max(1000).optional(),
})

export type SubmissionInput = z.infer<typeof submissionSchema>
