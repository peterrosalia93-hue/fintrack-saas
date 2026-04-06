import { useState, useEffect } from 'react'
import { Trash2 } from 'lucide-react'
import { getAssets, getLiabilities, saveAsset, saveLiability, deleteAsset, deleteLiability } from '../lib/supabase'

const formatMoney = (amount) => {
  return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(amount)
}

export default function Assets({ user }) {
  const [assets, setAssets] = useState([])
  const [liabilities, setLiabilities] = useState([])
  const [showAddAsset, setShowAddAsset] = useState(false)
  const [showAddLiab, setShowAddLiab] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    loadData()
  }, [user.id])

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadData = async () => {
    try {
      const [asts, liabs] = await Promise.all([getAssets(user.id), getLiabilities(user.id)])
      setAssets(asts)
      setLiabilities(liabs)
    } catch (err) {
      showToast('Failed to load data', 'error')
    }
  }

  const handleDeleteAsset = async (id) => {
    if (!confirm('Delete this asset?')) return
    try {
      await deleteAsset(user.id, id)
      showToast('Asset deleted')
      loadData()
    } catch (err) {
      showToast('Failed to delete asset', 'error')
    }
  }

  const handleDeleteLiability = async (id) => {
    if (!confirm('Delete this liability?')) return
    try {
      await deleteLiability(user.id, id)
      showToast('Liability deleted')
      loadData()
    } catch (err) {
      showToast('Failed to delete liability', 'error')
    }
  }

  const totalAssets = assets.reduce((sum, a) => sum + a.value, 0)
  const totalLiabilities = liabilities.reduce((sum, l) => sum + l.value, 0)
  const netWorth = totalAssets - totalLiabilities

  return (
    <div className="p-4 md:p-8 pb-24">
      <h1 className="text-2xl font-heading font-bold mb-6">Assets & Liabilities</h1>

      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg font-semibold text-white ${toast.type === 'error' ? 'bg-danger' : 'bg-success'}`}>
          {toast.message}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Assets */}
        <div className="bg-surface p-6 rounded-xl shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-heading font-semibold text-lg">Assets</h3>
            <button onClick={() => setShowAddAsset(true)} className="text-primary font-semibold">+ Add</button>
          </div>
          {assets.length === 0 ? (
            <p className="text-text-secondary">No assets added</p>
          ) : (
            <div className="space-y-2">
              {assets.map(a => (
                <div key={a.id} className="flex justify-between items-center p-2 bg-background rounded group">
                  <div>
                    <span className="font-semibold">{a.name}</span>
                    <span className="text-text-secondary text-xs ml-2">{a.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-primary">{formatMoney(a.value)}</span>
                    <button onClick={() => handleDeleteAsset(a.id)} className="text-danger opacity-0 group-hover:opacity-100 transition-opacity p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="flex justify-between font-bold pt-2 border-t">
                <span>Total</span>
                <span className="font-mono text-primary">{formatMoney(totalAssets)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Liabilities */}
        <div className="bg-surface p-6 rounded-xl shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-heading font-semibold text-lg">Liabilities</h3>
            <button onClick={() => setShowAddLiab(true)} className="text-danger font-semibold">+ Add</button>
          </div>
          {liabilities.length === 0 ? (
            <p className="text-text-secondary">No liabilities added</p>
          ) : (
            <div className="space-y-2">
              {liabilities.map(l => (
                <div key={l.id} className="flex justify-between items-center p-2 bg-background rounded group">
                  <div>
                    <span className="font-semibold">{l.name}</span>
                    <span className="text-text-secondary text-xs ml-2">{l.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-danger">{formatMoney(l.value)}</span>
                    <button onClick={() => handleDeleteLiability(l.id)} className="text-danger opacity-0 group-hover:opacity-100 transition-opacity p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="flex justify-between font-bold pt-2 border-t">
                <span>Total</span>
                <span className="font-mono text-danger">{formatMoney(totalLiabilities)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 bg-primary text-white p-6 rounded-xl">
        <h3 className="font-heading font-semibold text-lg">Net Worth</h3>
        <p className="text-4xl font-mono font-bold mt-2">{formatMoney(netWorth)}</p>
      </div>

      {showAddAsset && <AddAssetModal onClose={() => setShowAddAsset(false)} onSave={loadData} userId={user.id} showToast={showToast} />}
      {showAddLiab && <AddLiabilityModal onClose={() => setShowAddLiab(false)} onSave={loadData} userId={user.id} showToast={showToast} />}
    </div>
  )
}

function AddAssetModal({ onClose, onSave, userId, showToast }) {
  const [name, setName] = useState('')
  const [value, setValue] = useState('')
  const [category, setCategory] = useState('Cash')

  const handleSave = async () => {
    if (!name || !value || parseFloat(value) <= 0) {
      showToast('Enter a valid name and amount', 'error')
      return
    }
    try {
      await saveAsset(userId, { name, value: parseFloat(value), category })
      showToast('Asset added')
      onSave()
      onClose()
    } catch (err) {
      showToast('Failed to save asset', 'error')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-surface p-6 rounded-xl w-full max-w-md">
        <h3 className="font-heading font-semibold text-lg mb-4">Add Asset</h3>
        <input placeholder="Name (e.g. Bank, Property)" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 border rounded-lg mb-3" />
        <input type="number" placeholder="Value (KES)" value={value} onChange={(e) => setValue(e.target.value)} min="0" className="w-full p-3 border rounded-lg mb-3" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3 border rounded-lg mb-4">
          <option>Cash</option><option>Bank</option><option>Property</option><option>Investments</option><option>Vehicle</option><option>Other</option>
        </select>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 p-3 border rounded-lg font-semibold">Cancel</button>
          <button onClick={handleSave} className="flex-1 bg-primary text-white p-3 rounded-lg font-semibold">Save</button>
        </div>
      </div>
    </div>
  )
}

function AddLiabilityModal({ onClose, onSave, userId, showToast }) {
  const [name, setName] = useState('')
  const [value, setValue] = useState('')
  const [category, setCategory] = useState('Loan')

  const handleSave = async () => {
    if (!name || !value || parseFloat(value) <= 0) {
      showToast('Enter a valid name and amount', 'error')
      return
    }
    try {
      await saveLiability(userId, { name, value: parseFloat(value), category })
      showToast('Liability added')
      onSave()
      onClose()
    } catch (err) {
      showToast('Failed to save liability', 'error')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-surface p-6 rounded-xl w-full max-w-md">
        <h3 className="font-heading font-semibold text-lg mb-4">Add Liability</h3>
        <input placeholder="Name (e.g. Loan, Credit)" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 border rounded-lg mb-3" />
        <input type="number" placeholder="Amount (KES)" value={value} onChange={(e) => setValue(e.target.value)} min="0" className="w-full p-3 border rounded-lg mb-3" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3 border rounded-lg mb-4">
          <option>Loan</option><option>Credit Card</option><option>Mortgage</option><option>Fuliza</option><option>Other</option>
        </select>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 p-3 border rounded-lg font-semibold">Cancel</button>
          <button onClick={handleSave} className="flex-1 bg-danger text-white p-3 rounded-lg font-semibold">Save</button>
        </div>
      </div>
    </div>
  )
}
