export type Room = {
  _id: string
  name: string
  description?: string
  image?: string
  managerId?: string
  createdBy: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type ExpenseParticipant = {
  userId: string
  name: string
  email: string
  image?: string
  role: "manager" | "member"
  joinedAt: string
  leftAt?: string | null
  isActive: boolean
}

export type RoomMemberUser = {
  _id: string
  name: string
  email: string
  image?: string
  isActive?: boolean
  isEmailVerified?: boolean
  authProvider?: string
  lastLoginAt?: string
  createdAt?: string
  updatedAt?: string
  roleId?: {
    _id: string
    name: string
    key: string
  }
}

export type RoomMember = {
  _id: string
  roomId: string
  userId: RoomMemberUser
  joinedAt: string
  leftAt?: string
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export type AddMemberResult = {
  member: RoomMember
  isNewUser: boolean
  emailSent: boolean
}

export type ExpenseMemberShare = {
  userId: string
  share: number
}

export type Expense = {
  _id: string
  roomId: string
  title: string
  amount: number
  description?: string
  date: string
  paidByUserId?: string
  presentMemberIds: string[]
  /** Computed by the API from amount + presentMemberIds (not stored). */
  memberShares: ExpenseMemberShare[]
  billPeriod: string
  isLocked: boolean
  createdBy: string
  createdAt: string
  updatedAt: string
}

export type MemberSummary = {
  userId: string
  currentShare: number
  previousPending: number
  paymentsReceived: number
  netPaidFor: number
  finalAmount: number
  settlementStatus: "pending" | "partial" | "settled"
}

export type SettlementTransfer = {
  fromUserId: string
  toUserId: string
  amount: number
}

export type Bill = {
  _id: string
  roomId: string
  period: string
  version: number
  status: "draft" | "locked"
  generatedAt?: string
  generatedBy?: string
  memberSummaries: MemberSummary[]
  settlementTransfers: SettlementTransfer[]
  lockedExpenseIds: string[]
  createdAt: string
  updatedAt: string
}

export type Payment = {
  _id: string
  billId: string
  roomId: string
  payerId: {
    _id: string
    name: string
    email: string
    image?: string
  }
  amount: number
  recordedBy: string
  notes?: string
  paidAt: string
  createdAt: string
}

export type CreateExpenseInput = {
  title: string
  amount: number
  description?: string
  date: string
  paidByUserId: string
  presentMemberIds: string[]
}

export type CreatePaymentInput = {
  payerId: string
  amount: number
  notes?: string
  paidAt?: string
}
