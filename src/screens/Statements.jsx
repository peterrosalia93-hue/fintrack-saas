import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { getTransactions, getAssets, getLiabilities } from '../lib/supabase'

const formatMoney = (amount) => {
  return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(amount)
}

const COLORS = ['#78716C', '#65A30D', '#F59E0B', '#B91C1C', '#3B82F6', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16']

export default function Statements({ user }) {
  const [transactions, setTransactions] = useState([])
  const [assets, setAssets] = useState([])
  const [liabilities, setLiabilities] = useState([])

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
  }

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const totalAssets = assets.reduce((sum, a) => sum + a.value, 0)
  const totalLiabilities = liabilities.reduce((sum, l) => sum + l.value, 0)
  const netWorth = totalAssets - totalLiabilities

  const expenseBreakdown = () => {
    const breakdown = {}
    transactions.filter(t => t.type === 'expense').forEach(t => {
      breakdown[t.category] = (breakdown[t.category] || 0) + t.amount
    })
    return Object.entries(breakdown).map(([name, value], index) => ({
      name, value, color: COLORS[index % COLORS.length]
    }))
  }

  return (
    <div className="p-4 md:p-8 pb-24">
      <h1 className="text-2xl font-heading font-bold mb-6">Financial Statements</h1>

      <div className="space-y-6">
        {/* Income Statement */}
        <div className="bg-surface p-6 rounded-xl shadow-sm">
          <h3 className="font-heading font-semibold text-lg mb-4">Income Statement</h3>
          <div className="space-y-2">
            <div className="flex justify-between py-2 border-b">
              <span>Total Income</span>
              <span className="font-mono text-success">{formatMoney(totalIncome)}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span>Total Expenses</span>
              <span className="font-mono text-danger">({formatMoney(totalExpenses)})</span>
            </div>
            <div className="flex justify-between py-2 font-bold text-lg">
              <span>Net Income</span>
              <span className={`font-mono ${totalIncome - totalExpenses >= 0 ? 'text-success' : 'text-danger'}`}>
                {formatMoney(totalIncome - totalExpenses)}
              </span>
            </div>
          </div>
        </div>

        {/* Balance Sheet */}
        <div className="bg-surface p-6 rounded-xl shadow-sm">
          <h3 className="font-heading font-semibold text-lg mb-4">Balance Sheet</h3>
          <div className="space-y-2">
            <div className="flex justify-between py-2 border-b">
              <span>Total Assets</span>
              <span className="font-mono text-primary">{formatMoney(totalAssets)}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span>Total Liabilities</span>
              <span className="font-mono text-danger">({formatMoney(totalLiabilities)})</span>
            </div>
            <div className="flex justify-between py-2 font-bold text-lg">
              <span>Net Worth</span>
              <span className={`font-mono ${netWorth >= 0 ? 'text-primary' : 'text-danger'}`}>
                {formatMoney(netWorth)}
              </span>
            </div>
          </div>
        </div>

        {/* Expense Breakdown */}
        {expenseBreakdown().length > 0 && (
          <div className="bg-surface p-6 rounded-xl shadow-sm">
            <h3 className="font-heading font-semibold text-lg mb-4">Expense Breakdown</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={expenseBreakdown()} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {expenseBreakdown().map((entry, index) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatMoney(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}