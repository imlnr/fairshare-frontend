import { useState, useEffect, useCallback } from "react"
import { billsApi } from "@/features/rooms/api/bills-api"
import { paymentsApi } from "@/features/rooms/api/payments-api"
import type { Bill, Payment, CreatePaymentInput } from "@/features/rooms/types"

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

export function useBillPayments(roomId: string, billId: string) {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true)
      const data = await paymentsApi.list(roomId, billId)
      setPayments(data)
    } finally {
      setLoading(false)
    }
  }, [roomId, billId])

  useEffect(() => {
    void fetchPayments()
  }, [fetchPayments])

  const recordPayment = useCallback(
    async (input: CreatePaymentInput) => {
      const payment = await paymentsApi.create(roomId, billId, input)
      await fetchPayments()
      return payment
    },
    [roomId, billId, fetchPayments]
  )

  return { payments, loading, recordPayment, refetch: fetchPayments }
}
