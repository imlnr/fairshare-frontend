import { useMemo } from "react"
import { toast as sonnerToast, type ExternalToast } from "sonner"

export type ToastOptions = ExternalToast

export type ToastPromiseMessages<T> = {
  loading: string
  success: string | ((data: T) => string)
  error: string | ((error: unknown) => string)
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }

  if (typeof error === "string" && error.trim()) {
    return error
  }

  return fallback
}

export function useToast() {
  return useMemo(
    () => ({
      success(message: string, options?: ToastOptions) {
        return sonnerToast.success(message, options)
      },

      error(message: string, options?: ToastOptions) {
        return sonnerToast.error(message, options)
      },

      warning(message: string, options?: ToastOptions) {
        return sonnerToast.warning(message, options)
      },

      info(message: string, options?: ToastOptions) {
        return sonnerToast.info(message, options)
      },

      loading(message: string, options?: ToastOptions) {
        return sonnerToast.loading(message, options)
      },

      message(message: string, options?: ToastOptions) {
        return sonnerToast.message(message, options)
      },

      promise<T>(
        promise: Promise<T> | (() => Promise<T>),
        messages: ToastPromiseMessages<T>,
        options?: ToastOptions
      ) {
        return sonnerToast.promise(promise, { ...messages, ...options })
      },

      dismiss(toastId?: string | number) {
        return sonnerToast.dismiss(toastId)
      },

      fromError(error: unknown, fallback = "Something went wrong", options?: ToastOptions) {
        return sonnerToast.error(getErrorMessage(error, fallback), options)
      },
    }),
    []
  )
}
