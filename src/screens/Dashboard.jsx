import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Home, Receipt, FileText, PiggyBank, Settings, LogOut, Plus } from 'lucide-react'
import { getTransactions, getAssets, getLiabilities, getCurrentUser, saveTransaction } from '../lib/supabase'

const formatMoney = (amount) => {
  return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(amount)
}

const categories = {
  income: ['Salary', 'Business', 'Investments', 'Gifts', 'Other'],
  expense: ['Food', 'Transport', 'Housing', 'Utilities', 'Entertainment', 'Shopping', 'Health', 'Education', 'Other']
}

export default function Dashboard({ user, onLogout }) {
  const [transactions, setTransactions] = useState([])
  const [assets, setAssets] = useState([])
  const [liabilities, setLiabilities] = useState([])
  const [showAddTx, setShowAddTx] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [user.id])

  const loadData = async () => {
    const [txs, asts, liabs] = await Promise.all([
      getTransactions(user.id),
      getAssets(user.id),
      getLiabilities(user.id)
    ])
    setTransactions(txs)
    setAssets(asts)
    setLiabilities(liabs)
    setLoading(false)
  }

  const handleAddTx = async (tx) => {
    await saveTransaction(user.id, tx)
    loadData()
    setShowAddTx(false)
  }

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const totalAssets = assets.reduce((sum, a) => sum + a.value, 0)
  const totalLiabilities = liabilities.reduce((sum, l) => sum + l.value, 0)
  const netWorth = totalAssets - totalLiabilities
  const netIncome = totalIncome - totalExpenses

  const monthlyData = () => {
    const months = {}
    transactions.forEach(t => {
      const month = t.date?.slice(0, 7) || new Date().toISOString().slice(0, 7)
      if (!months[month]) months[month] = { month, income: 0, expense: 0 }
      if (t.type === 'income') months[month].income += t.amount
      else months[month].expense += t.amount
    })
    return Object.values(months).sort((a, b) => a.month.localeCompare(b.month)).slice(-6)
  }

  const navItems = [
    { icon: Home, label: 'Dashboard', path: '/' },
    { icon: Receipt, label: 'Transactions', path: '/transactions' },
    { icon: FileText, label: 'Statements', path: '/statements' },
    { icon: PiggyBank, label: 'Assets', path: '/assets' },
    { icon: Settings, label: 'Settings', path: '/settings' }
  ]

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-surface min-h-screen p-4 border-r">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <span className="text-white font-bold">F</span>
          </div>
          <span className="text-xl font-heading font-bold">FinTrack</span>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-background text-text-secondary hover:text-text-primary"
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <button onClick={onLogout} className="flex items-center gap-3 p-3 rounded-lg hover:bg-background text-danger">
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 pb-20 md:pb-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-heading font-bold">Welcome back!</h1>
            <p className="text-text-secondary">{user.email}</p>
          </div>
          <button onClick={() => setShowAddTx(true)} className="bg-primary text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 hover:bg-primary/90">
            <Plus className="w-4 h-4" />
            Add Transaction
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-surface p-4 rounded-xl shadow-sm">
            <p className="text-text-secondary text-sm">Total Income</p>
            <p className="text-xl font-mono font-bold text-success">{formatMoney(totalIncome)}</p>
          </div>
          <div className="bg-surface p-4 rounded-xl shadow-sm">
            <p className="text-text-secondary text-sm">Total Expenses</p>
            <p className="text-xl font-mono font-bold text-danger">{formatMoney(totalExpenses)}</p>
          </div>
          <div className="bg-surface p-4 rounded-xl shadow-sm">
            <p className="text-text-secondary text-sm">Net Income</p>
            <p className={`text-xl font-mono font-bold ${netIncome >= 0 ? 'text-success' : 'text-danger'}`}>{formatMoney(netIncome)}</p>
          </div>
          <div className="bg-surface p-4 rounded-xl shadow-sm">
            <p className="text-text-secondary text-sm">Net Worth</p>
            <p className={`text-xl font-mono font-bold ${netWorth >= 0 ? 'text-primary' : 'text-danger'}`}>{formatMoney(netWorth)}</p>
          </div>
        </div>

        {/* Monthly Chart */}
        {transactions.length > 0 && (
          <div className="bg-surface p-6 rounded-xl shadow-sm mb-8">
            <h3 className="font-heading font-semibold mb-4">Income vs Expenses</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => formatMoney(value)} />
                <Bar dataKey="income" fill="#65A30D" name="Income" />
                <Bar dataKey="expense" fill="#B91C1C" name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent Transactions */}
        <div className="bg-surface p-6 rounded-xl shadow-sm">
          <h3 className="font-heading font-semibold mb-4">Recent Transactions</h3>
          {transactions.length === 0 ? (
            <p className="text-text-secondary">No transactions yet</p>
          ) : (
            <div className="space-y-2">
              {transactions.slice(0, 5).map(t => (
                <div key={t.id} className="flex justify-between items-center p-3 bg-background rounded-lg">
                  <div>
                    <p className="font-semibold">{t.description}</p>
                    <p className="text-text-secondary text-sm">{t.category} • {t.date}</p>
                  </div>
                  <p className={`font-mono font-bold ${t.type === 'income' ? 'text-success' : 'text-danger'}`}>
                    {t.type === 'income' ? '+' : '-'}{formatMoney(t.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t md:hidden flex justify-around p-3">
        {navItems.map(item => (
          <Link key={item.path} to={item.path} className="text-xs flex flex-col items-center text-text-secondary">
            <item.icon className="w-5 h-5 mb-1" />
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Add Transaction Modal */}
      {showAddTx && <AddTransactionModal onClose={() => setShowAddTx(false)} onSave={handleAddTx} />}
    </div>
  )
}

function AddTransactionModal({ onClose, onSave }) {
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  const handleSave = () => {
    if (!amount || !description) return
    onSave({
      type,
      amount: parseFloat(amount),
      category,
      description,
      date
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-surface p-6 rounded-xl w-full max-w-md">
        <h3 className="font-heading font-semibold text-lg mb-4">Add Transaction</h3>
        
        <div className="flex gap-2 mb-4">
          <button onClick={() => setType('income')} className={`flex-1 p-3 rounded-lg font-semibold ${type === 'income' ? 'bg-success text-white' : 'bg-background'}`}>Income</button>
          <button onClick={() => setType('expense')} className={`flex-1 p-3 rounded-lg font-semibold ${type === 'expense' ? 'bg-danger text-white' : 'bg-background'}`}>Expense</button>
        </div>

        <input type="number" placeholder="Amount (KES)" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full p-3 border rounded-lg mb-3" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3 border rounded-lg mb-3">
          {(type === 'income' ? categories.income : categories.expense).map(cat => <option key={cat}>{cat}</option>)}
        </select>
        <input type="text" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3 border rounded-lg mb-3" />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-3 border rounded-lg mb-4" />

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 p-3 border rounded-lg font-semibold">Cancel</button>
          <button onClick={handleSave} className="flex-1 bg-primary text-white p-3 rounded-lg font-semibold">Save</button>
        </div>
      </div>
    </div>
  )
}