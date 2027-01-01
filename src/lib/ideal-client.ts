// Prospects reviewed by hand against the ideal-client profile carry IDEAL_CLIENT_TAG. Those
// whose decision maker isn't known yet also carry OWNER_TO_CONFIRM_TAG.

export const IDEAL_CLIENT_TAG = 'ideal-client'
export const OWNER_TO_CONFIRM_TAG = 'owner-to-confirm'

export type IdealClientFilter = 'all' | 'ideal' | 'ideal-with-owner'

export function matchesIdealClientFilter(tags: string[] | null | undefined, filter: IdealClientFilter | '' | undefined): boolean {
  if (!filter || filter === 'all') return true
  const own = tags ?? []
  if (!own.includes(IDEAL_CLIENT_TAG)) return false
  return filter === 'ideal' || !own.includes(OWNER_TO_CONFIRM_TAG)
}
