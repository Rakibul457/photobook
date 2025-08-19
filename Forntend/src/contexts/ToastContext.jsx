import { createContext, useContext, useState } from "react"
import React from "react"

const ToastContext = createContext()

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
}

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])

  const addToast = (message, type = "info", duration = 3000) => {
    const id = Date.now() + Math.random()
    const newToast = { id, message, type, duration }
    
    setToasts(prev => [...prev, newToast])
    
    // Auto remove toast after duration
    setTimeout(() => {
      removeToast(id)
    }, duration)
  }

  // Listen for global toast events
  React.useEffect(() => {
    const handler = (e) => {
      const { message, type, duration } = e.detail || {}
      if (message) addToast(message, type, duration)
    }
    window.addEventListener("toast:show", handler)
    return () => window.removeEventListener("toast:show", handler)
  }, [])

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }

  const success = (message, duration) => addToast(message, "success", duration)
  const error = (message, duration) => addToast(message, "error", duration)
  const info = (message, duration) => addToast(message, "info", duration)
  const warning = (message, duration) => addToast(message, "warning", duration)

  const value = {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    info,
    warning
  }

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
} 