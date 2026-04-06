import { useState, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { getTransactions, saveTransaction, deleteTransaction } from '../lib/supabase'

const formatMoney = (amount) => {
  return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(amount)
}

const categories = {
  income: ['Salary', 'Business', 'Investments', 'Gifts', 'Other'],
  expense: ['Food', 'Transport', 'Housing', 'Utilities', 'Entertainment', 'Shopping', 'Health', 'Education', 'Other']
}

export default function Transactions({ user }) {
  const [transactions, setTransactions] = useState([])
  const [showAdd, setShowAdd] = useState(false)
  const [filter, setFilter] = useState('all')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    loadTransactions()
  }, [user.id])

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadTransactions = async () => {
    try {
      const data = await getTransactions(user.id)
      setTransactions(data)
    } catch (err) {
      showToast('Failed to load transactions', 'error')
    }
  }

  const handleAdd = async (tx) => {
    try {
      await saveTransaction(user.id, tx)
      showToast('Transaction added')
      loadTransactions()
      setShowAdd(false)
    } catch (err) {
      showToast('Failed to save transaction', 'error')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this transaction?')) return
    try {
      await deleteTransaction(user.id, id)
      showToast('Transaction deleted')
      loadTransactions()
    } catch (err) {
      showToast('Failed to delete transaction', 'error')
    }
  }

  const filtered = filter === 'all' ? transactions : transactions.filter(t => t.type === filter)

  return (
    <div className="p-4 md:p-8 pb-24">
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg font-semibold text-white ${toast.type === 'error' ? 'bg-danger' : 'bg-success'}`}>
          {toast.message}
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-heading font-bold">Transactions</h1>
        <button onClick={() => setShowAdd(true)} className="bg-primary text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {['all', 'income', 'expense'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg font-semibold capitalize ${filter === f ? 'bg-primary text-white' : 'bg-surface hover:bg-background'}`}>
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-text-secondary">No transactions yet</p>
          <button onClick={() => setShowAdd(true)} className="mt-4 text-primary font-semibold">+ Add your first transaction</button>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(t => (
            <div key={t.id} className="bg-surface p-4 rounded-xl shadow-sm flex justify-between items-center group">
              <div>
                <p className="font-semibold">{t.description}</p>
                <p className="text-text-secondary text-sm">{t.category} • {t.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <p className={`font-mono font-bold ${t.type === 'income' ? 'text-success' : 'text-danger'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatMoney(t.amount)}
                </p>
                <button onClick={() => handleDelete(t.id)} className="text-danger opacity-0 group-hover:opacity-100 transition-opacity p-1" title="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && <AddModal onClose={() => setShowAdd(false)} onSave={handleAdd} />}
    </div>
  )
}

function AddModal({ onClose, onSave }) {
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  const handleSave = () => {
    if (!amount || !description || parseFloat(amount) <= 0) return
    onSave({ type, amount: parseFloat(amount), category, description, date })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-surface p-6 rounded-xl w-full max-w-md">
        <h3 className="font-heading font-semibold text-lg mb-4">Add Transaction</h3>
        <div className="flex gap-2 mb-4">
          <button onClick={() => { setType('income'); setCategory('Salary') }} className={`flex-1 p-3 rounded-lg font-semibold ${type === 'income' ? 'bg-success text-white' : 'bg-background'}`}>Income</button>
          <button onClick={() => { setType('expense'); setCategory('Food') }} className={`flex-1 p-3 rounded-lg font-semibold ${type === 'expense' ? 'bg-danger text-white' : 'bg-background'}`}>Expense</button>
        </div>
        <input type="number" placeholder="Amount (KES)" value={amount} onChange={(e) => setAmount(e.target.value)} min="0" className="w-full p-3 border rounded-lg mb-3" />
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
