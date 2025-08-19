import { createContext, useContext, useState, useEffect } from "react"
import { api } from "../services/api"
import { useToast } from "./ToastContext"

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [accessToken, setAccessToken] = useState(localStorage.getItem("accessToken"))
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem("refreshToken"))
  const { success } = useToast ? useToast() : { success: () => {} }

  useEffect(() => {
    if (accessToken) {
      fetchUser()
    } else {
      setLoading(false)
    }
  }, [accessToken])

  // Listen for auth logout events from API interceptor
  useEffect(() => {
    const handleAuthLogout = () => {
      logout()
      if (success) success("You have been logged out.")
    }

    window.addEventListener('auth:logout', handleAuthLogout)
    
    return () => {
      window.removeEventListener('auth:logout', handleAuthLogout)
    }
  }, [])

  const fetchUser = async () => {
    try {
      const response = await api.get("/users/me")
      setUser(response.data)
    } catch (error) {
      console.error("Failed to fetch user:", error)
      logout()
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password })
      const { accessToken: newAccessToken, refreshToken: newRefreshToken, user: userData } = response.data

      setAccessToken(newAccessToken)
      setRefreshToken(newRefreshToken)
      setUser(userData)

      localStorage.setItem("accessToken", newAccessToken)
      localStorage.setItem("refreshToken", newRefreshToken)

      return { success: true }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      }
    }
  }

  const register = async (name, email, password) => {
    try {
      const response = await api.post("/auth/signup", { name, email, password })
      const { accessToken: newAccessToken, refreshToken: newRefreshToken, user: userData } = response.data

      setAccessToken(newAccessToken)
      setRefreshToken(newRefreshToken)
      setUser(userData)

      localStorage.setItem("accessToken", newAccessToken)
      localStorage.setItem("refreshToken", newRefreshToken)

      return { success: true }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Registration failed",
      }
    }
  }

  const logout = () => {
    setUser(null)
    setAccessToken(null)
    setRefreshToken(null)
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
    // Dispatch a global event for toast
    window.dispatchEvent(new CustomEvent("toast:show", { detail: { message: "You have been logged out.", type: "success" } }));
  }

  const refreshAccessToken = async () => {
    try {
      const response = await api.post("/auth/refresh-token", {
        refreshToken: refreshToken,
      })
      const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data

      setAccessToken(newAccessToken)
      setRefreshToken(newRefreshToken)
      localStorage.setItem("accessToken", newAccessToken)
      localStorage.setItem("refreshToken", newRefreshToken)

      return newAccessToken
    } catch (error) {
      logout()
      return null
    }
  }

  const value = {
    user,
    loading,
    accessToken,
    refreshToken,
    login,
    register,
    logout,
    refreshAccessToken,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
