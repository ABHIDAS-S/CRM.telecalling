import { useEffect } from "react"
import { useNavigate } from "react-router-dom"

const getTokenExpiry = (token) => {
  try {
    const payload = token.split(".")[1]
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/")
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")
    const decoded = JSON.parse(window.atob(paddedBase64))
    return Number(decoded.exp) * 1000
  } catch {
    return null
  }
}

const clearSession = () => {
  localStorage.clear()
  sessionStorage.clear()
}

const useAutoLogout = (isActive) => {
  const navigate = useNavigate()

  useEffect(() => {
    if (!isActive) return undefined

    const token = localStorage.getItem("authToken")
    const expiresAt = token && getTokenExpiry(token)
    const logout = () => {
      clearSession()
      navigate("/", { replace: true })
    }

    if (!expiresAt || expiresAt <= Date.now()) {
      logout()
      return undefined
    }

    const timeout = window.setTimeout(logout, expiresAt - Date.now())
    return () => window.clearTimeout(timeout)
  }, [isActive, navigate])
}

export default useAutoLogout
