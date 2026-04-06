// Supabase configuration for FinTrack SaaS
// When VITE_SUPABASE_URL is set, connects to real Supabase
// Otherwise uses demo mode (localStorage)

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const DEMO_MODE = !supabaseUrl

// Real Supabase client
export const supabase = DEMO_MODE 
  ? null 
  : createClient(supabaseUrl, supabaseAnonKey)

// Auth functions - work in both demo and real mode
// Generate a stable demo user ID from email so data persists across logins
const getDemoUserId = (email) => {
  let hash = 0
  for (let i = 0; i < email.length; i++) {
    hash = ((hash << 5) - hash) + email.charCodeAt(i)
    hash |= 0
  }
  return 'demo-' + Math.abs(hash).toString(36)
}

export const signUp = async (email, password) => {
  if (DEMO_MODE) {
    const demoUser = { id: getDemoUserId(email), email }
    localStorage.setItem('fintrack_user', JSON.stringify(demoUser))
    if (!localStorage.getItem(`fintrack_trans_${demoUser.id}`)) {
      localStorage.setItem(`fintrack_trans_${demoUser.id}`, '[]')
      localStorage.setItem(`fintrack_assets_${demoUser.id}`, '[]')
      localStorage.setItem(`fintrack_liab_${demoUser.id}`, '[]')
    }
    return { data: { user: demoUser }, error: null }
  }
  return await supabase.auth.signUp({ email, password })
}

export const signIn = async (email, password) => {
  if (DEMO_MODE) {
    const demoUser = { id: getDemoUserId(email), email }
    localStorage.setItem('fintrack_user', JSON.stringify(demoUser))
    if (!localStorage.getItem(`fintrack_trans_${demoUser.id}`)) {
      localStorage.setItem(`fintrack_trans_${demoUser.id}`, '[]')
      localStorage.setItem(`fintrack_assets_${demoUser.id}`, '[]')
      localStorage.setItem(`fintrack_liab_${demoUser.id}`, '[]')
    }
    return { data: { user: demoUser }, error: null }
  }
  return await supabase.auth.signInWithPassword({ email, password })
}

export const signOut = async () => {
  if (DEMO_MODE) {
    localStorage.removeItem('fintrack_user')
    return { error: null }
  }
  return await supabase.auth.signOut()
}

export const getCurrentUser = async () => {
  if (DEMO_MODE) {
    const stored = localStorage.getItem('fintrack_user')
    return stored ? JSON.parse(stored) : null
  }
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// Database operations - fallback to localStorage in demo mode

export const getTransactions = async (userId) => {
  if (DEMO_MODE) {
    const data = localStorage.getItem(`fintrack_trans_${userId}`)
    return data ? JSON.parse(data) : []
  }
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  return error ? [] : data
}

export const saveTransaction = async (userId, transaction) => {
  if (DEMO_MODE) {
    const existing = await getTransactions(userId)
    const newTx = { 
      ...transaction, 
      id: Date.now(), 
      user_id: userId, 
      created_at: new Date().toISOString() 
    }
    const updated = [newTx, ...existing]
    localStorage.setItem(`fintrack_trans_${userId}`, JSON.stringify(updated))
    return { data: newTx, error: null }
  }
  return await supabase
    .from('transactions')
    .insert({ ...transaction, user_id: userId })
    .select()
    .single()
}

export const deleteTransaction = async (userId, transactionId) => {
  if (DEMO_MODE) {
    const existing = await getTransactions(userId)
    const filtered = existing.filter(t => t.id !== transactionId)
    localStorage.setItem(`fintrack_trans_${userId}`, JSON.stringify(filtered))
    return { error: null }
  }
  return await supabase
    .from('transactions')
    .delete()
    .eq('id', transactionId)
    .eq('user_id', userId)
}

export const getAssets = async (userId) => {
  if (DEMO_MODE) {
    const data = localStorage.getItem(`fintrack_assets_${userId}`)
    return data ? JSON.parse(data) : []
  }
  const { data, error } = await supabase
    .from('assets')
    .select('*')
    .eq('user_id', userId)
  return error ? [] : data
}

export const saveAsset = async (userId, asset) => {
  if (DEMO_MODE) {
    const existing = await getAssets(userId)
    const newAsset = { 
      ...asset, 
      id: Date.now(), 
      user_id: userId, 
      created_at: new Date().toISOString() 
    }
    const updated = [newAsset, ...existing]
    localStorage.setItem(`fintrack_assets_${userId}`, JSON.stringify(updated))
    return { data: newAsset, error: null }
  }
  return await supabase
    .from('assets')
    .insert({ ...asset, user_id: userId })
    .select()
    .single()
}

export const deleteAsset = async (userId, assetId) => {
  if (DEMO_MODE) {
    const existing = await getAssets(userId)
    const filtered = existing.filter(a => a.id !== assetId)
    localStorage.setItem(`fintrack_assets_${userId}`, JSON.stringify(filtered))
    return { error: null }
  }
  return await supabase
    .from('assets')
    .delete()
    .eq('id', assetId)
    .eq('user_id', userId)
}

export const getLiabilities = async (userId) => {
  if (DEMO_MODE) {
    const data = localStorage.getItem(`fintrack_liab_${userId}`)
    return data ? JSON.parse(data) : []
  }
  const { data, error } = await supabase
    .from('liabilities')
    .select('*')
    .eq('user_id', userId)
  return error ? [] : data
}

export const saveLiability = async (userId, liability) => {
  if (DEMO_MODE) {
    const existing = await getLiabilities(userId)
    const newLiab = { 
      ...liability, 
      id: Date.now(), 
      user_id: userId, 
      created_at: new Date().toISOString() 
    }
    const updated = [newLiab, ...existing]
    localStorage.setItem(`fintrack_liab_${userId}`, JSON.stringify(updated))
    return { data: newLiab, error: null }
  }
  return await supabase
    .from('liabilities')
    .insert({ ...liability, user_id: userId })
    .select()
    .single()
}

export const deleteLiability = async (userId, liabilityId) => {
  if (DEMO_MODE) {
    const existing = await getLiabilities(userId)
    const filtered = existing.filter(l => l.id !== liabilityId)
    localStorage.setItem(`fintrack_liab_${userId}`, JSON.stringify(filtered))
    return { error: null }
  }
  return await supabase
    .from('liabilities')
    .delete()
    .eq('id', liabilityId)
    .eq('user_id', userId)
}