import { useCallback } from "react"
import { paymentsApi } from "@/features/rooms/api/payments-api"
import { billsApi } from "@/features/rooms/api/bills-api"
import type { Bill, CreatePaymentInput } from "@/features/rooms/types"
import { useState, useEffect } from "react"

export function useBills(roomId: string) {
  const [bills, setBills] = useState<Bill[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchBills = useCallback(async () => {
    try {
      setLoading(true)
      const data = await billsApi.list(roomId)
      setBills(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bills")
    } finally {
      setLoading(false)
    }
  }, [roomId])

  useEffect(() => {
    void fetchBills()
  }, [fetchBills])

  const generateBill = useCallback(
    async (period: string) => {
      const bill = await billsApi.generate(roomId, period)
      await fetchBills()
      return bill
    },
    [roomId, fetchBills]
  )

  const reopenBill = useCallback(
    async (billId: string) => {
      const bill = await billsApi.reopen(roomId, billId)
      await fetchBills()
      return bill
    },
    [roomId, fetchBills]
  )

  return { bills, loading, error, generateBill, reopenBill, refetch: fetchBills }
}

/** Records a payment without eagerly listing payment history. */
export function useBillPayments(roomId: string, billId: string) {
  const recordPayment = useCallback(
    async (input: CreatePaymentInput) => {
      if (!billId) {
        throw new Error("No bill selected")
      }
      return paymentsApi.create(roomId, billId, input)
    },
    [roomId, billId]
  )

  return { recordPayment }
}
