import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { getCurrentUser, signIn, signUp, signOut } from './lib/supabase'
import Login from './screens/Login'
import Register from './screens/Register'
import Dashboard from './screens/Dashboard'
import Transactions from './screens/Transactions'
import Statements from './screens/Statements'
import Assets from './screens/Assets'
import Settings from './screens/Settings'

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    const userData = await getCurrentUser()
    setUser(userData)
    setLoading(false)
  }

  const handleLogin = async (email, password) => {
    const { data, error } = await signIn(email, password)
    if (!error) {
      setUser(data.user)
      return { success: true }
    }
    return { success: false, error: error.message }
  }

  const handleRegister = async (email, password) => {
    const { data, error } = await signUp(email, password)
    if (!error) {
      setUser(data.user)
      return { success: true }
    }
    return { success: false, error: error.message }
  }

  const handleLogout = async () => {
    await signOut()
    setUser(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
        <Route path="/register" element={!user ? <Register onRegister={handleRegister} /> : <Navigate to="/" />} />
        <Route path="/" element={user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/transactions" element={user ? <Transactions user={user} /> : <Navigate to="/login" />} />
        <Route path="/statements" element={user ? <Statements user={user} /> : <Navigate to="/login" />} />
        <Route path="/assets" element={user ? <Assets user={user} /> : <Navigate to="/login" />} />
        <Route path="/settings" element={user ? <Settings user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  )
}