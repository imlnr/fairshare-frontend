/** Matches backend EXPENSE_EDIT_WINDOW_MS — payer/manager may mutate within 24h of create. */
export const EXPENSE_EDIT_WINDOW_MS = 24 * 60 * 60 * 1000

export function isWithinExpenseEditWindow(createdAt: string | Date) {
  return Date.now() - new Date(createdAt).getTime() <= EXPENSE_EDIT_WINDOW_MS
}

export function getExpenseMutateBlockReason(options: {
  isLocked: boolean
  createdAt: string | Date
  paidByUserId?: string
  currentUserId?: string
  isManager?: boolean
}): string | null {
  const { isLocked, createdAt, paidByUserId, currentUserId, isManager } = options

  if (isLocked) {
    return "This expense is locked. Reopen the bill to edit."
  }

  if (!isWithinExpenseEditWindow(createdAt)) {
    return "The 24-hour edit window has closed. This expense can no longer be updated."
  }

  const isPayer = Boolean(currentUserId && paidByUserId === currentUserId)
  if (!isPayer && !isManager) {
    return "Only the person who paid for this expense can update it within 24 hours of adding it."
  }

  return null
}
