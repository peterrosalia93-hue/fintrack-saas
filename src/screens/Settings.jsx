import { useState } from 'react'
import { Download, Upload, Crown, CreditCard } from 'lucide-react'

export default function Settings({ user, onLogout }) {
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const exportData = () => {
    try {
      const trans = localStorage.getItem(`fintrack_trans_${user.id}`) || '[]'
      const assets = localStorage.getItem(`fintrack_assets_${user.id}`) || '[]'
      const liabs = localStorage.getItem(`fintrack_liab_${user.id}`) || '[]'

      const data = JSON.stringify({ transactions: JSON.parse(trans), assets: JSON.parse(assets), liabilities: JSON.parse(liabs) }, null, 2)
      const blob = new Blob([data], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `fintrack-backup-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      showToast('Data exported successfully')
    } catch (err) {
      showToast('Export failed', 'error')
    }
  }

  const importData = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        let count = 0
        if (data.transactions) { localStorage.setItem(`fintrack_trans_${user.id}`, JSON.stringify(data.transactions)); count += data.transactions.length }
        if (data.assets) { localStorage.setItem(`fintrack_assets_${user.id}`, JSON.stringify(data.assets)); count += data.assets.length }
        if (data.liabilities) { localStorage.setItem(`fintrack_liab_${user.id}`, JSON.stringify(data.liabilities)); count += data.liabilities.length }
        showToast(`Imported ${count} records. Refresh to see changes.`)
      } catch (err) {
        showToast('Invalid file format', 'error')
      }
    }
    reader.readAsText(file)
  }

  const upgradePlan = (tier) => {
    showToast(`M-Pesa payment for ${tier} plan coming soon`, 'info')
  }

  const plans = [
    { tier: 'free', name: 'Free', price: 0, features: ['50 transactions/month', 'Basic reports', '1 device'] },
    { tier: 'pro', name: 'Pro', price: 499, features: ['Unlimited transactions', 'Full statements', 'PDF export', 'Priority support'] },
    { tier: 'business', name: 'Business', price: 1499, features: ['Everything in Pro', 'Multiple accounts', 'Team members', 'API access'] }
  ]

  return (
    <div className="p-4 md:p-8 pb-24">
      <h1 className="text-2xl font-heading font-bold mb-6">Settings</h1>

      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg font-semibold text-white ${toast.type === 'error' ? 'bg-danger' : 'bg-success'}`}>
          {toast.message}
        </div>
      )}

      <div className="space-y-6">
        {/* Profile */}
        <div className="bg-surface p-6 rounded-xl shadow-sm">
          <h3 className="font-heading font-semibold mb-4">Profile</h3>
          <div className="space-y-2">
            <p><span className="text-text-secondary">Email:</span> {user.email}</p>
            <p><span className="text-text-secondary">User ID:</span> {user.id}</p>
          </div>
        </div>

        {/* Subscription Plans */}
        <div className="bg-surface p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <Crown className="w-5 h-5 text-accent" />
            <h3 className="font-heading font-semibold">Subscription Plans</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {plans.map(plan => (
              <div key={plan.tier} className={`p-4 rounded-lg border-2 ${plan.tier === 'pro' ? 'border-primary' : 'border-gray-100'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold">{plan.name}</span>
                  {plan.tier === 'pro' && <span className="text-xs bg-primary text-white px-2 py-1 rounded">Popular</span>}
                </div>
                <p className="text-2xl font-mono font-bold mb-3">KES {plan.price}<span className="text-sm text-text-secondary">/mo</span></p>
                <ul className="text-sm space-y-1 mb-4">
                  {plan.features.map((f, i) => (
                    <li key={i} className="text-text-secondary">• {f}</li>
                  ))}
                </ul>
                {plan.tier === 'free' ? (
                  <span className="block text-center text-text-secondary text-sm py-2">Current plan</span>
                ) : (
                  <button onClick={() => upgradePlan(plan.tier)} className={`w-full py-2 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 ${plan.tier === 'pro' ? 'bg-primary text-white' : 'bg-background'}`}>
                    <CreditCard className="w-4 h-4" /> Upgrade
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* M-Pesa Payment Integration */}
        <div className="bg-surface p-6 rounded-xl shadow-sm">
          <h3 className="font-heading font-semibold mb-4">Payment Methods</h3>
          <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold">M</div>
            <div>
              <p className="font-semibold">M-Pesa</p>
              <p className="text-sm text-text-secondary">Pay via STK Push - Coming soon</p>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-surface p-6 rounded-xl shadow-sm">
          <h3 className="font-heading font-semibold mb-4">Data Management</h3>
          <div className="flex flex-wrap gap-3">
            <button onClick={exportData} className="bg-secondary text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2">
              <Download className="w-4 h-4" /> Export
            </button>
            <label className="bg-primary text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" /> Import
              <input type="file" accept=".json" className="hidden" onChange={importData} />
            </label>
          </div>
        </div>

        {/* Logout */}
        <button onClick={onLogout} className="w-full bg-danger text-white p-4 rounded-xl font-semibold">
          Logout
        </button>
      </div>
    </div>
  )
}
