import { useState, useEffect } from 'react'
import axios from 'axios'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const API = 'http://localhost:8000'

const COLORS = {
  food: '#22c55e',
  transport: '#3b82f6',
  shopping: '#f59e0b',
  entertainment: '#ec4899',
  utilities: '#8b5cf6',
  health: '#ef4444',
  education: '#06b6d4',
  other: '#94a3b8'
}

const ICONS = {
  food: '🍔',
  transport: '🚗',
  shopping: '🛍️',
  entertainment: '🎬',
  utilities: '💡',
  health: '💊',
  education: '📚',
  other: '💸'
}

export default function App() {
  const [text, setText] = useState('')
  const [expenses, setExpenses] = useState([])
  const [summary, setSummary] = useState({})
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const [exp, sum] = await Promise.all([
      axios.get(`${API}/expenses`),
      axios.get(`${API}/summary`)
    ])
    setExpenses(exp.data)
    setSummary(sum.data)
  }

  const handleSubmit = async () => {
    if (!text.trim()) return
    setLoading(true)
    setFeedback(null)
    try {
      const res = await axios.post(`${API}/parse`, { text })
      setText('')
      setFeedback(`✅ Added ${res.data.count} expense${res.data.count > 1 ? 's' : ''}`)
      fetchData()
    } catch (err) {
      setFeedback("❌ Couldn't find any expenses in that. Try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    await axios.delete(`${API}/expenses/${id}`)
    fetchData()
  }

  const pieData = Object.entries(summary).map(([name, value]) => ({ name, value }))

  const totalSpent = Object.values(summary).reduce((a, b) => a + b, 0)

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '24px 16px' }}>

      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700 }}>💸 Expense Tracker</h1>
        <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px' }}>
          Type expenses naturally — "spent 200 on lunch and 50 on chai"
        </p>
      </div>

      {/* Input */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '20px', marginBottom: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSubmit()}
          placeholder="e.g. had chai for 20 bucks, took cab for 350, bought groceries for 800"
          style={{
            width: '100%', border: '1px solid #e2e8f0', borderRadius: '10px',
            padding: '12px', fontSize: '14px', resize: 'none', height: '80px',
            fontFamily: 'inherit', outline: 'none'
          }}
        />
        {feedback && (
          <p style={{ fontSize: '13px', marginTop: '8px', color: feedback.startsWith('✅') ? '#16a34a' : '#dc2626' }}>
            {feedback}
          </p>
        )}
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            marginTop: '12px', width: '100%', padding: '12px',
            background: loading ? '#94a3b8' : '#1a1a1a',
            color: 'white', border: 'none', borderRadius: '10px',
            fontSize: '15px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Parsing...' : 'Add Expenses'}
        </button>
      </div>

      {/* Summary */}
      {pieData.length > 0 && (
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', marginBottom: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Summary</h2>
            <span style={{ fontSize: '18px', fontWeight: 700, color: '#1a1a1a' }}>₹{totalSpent.toLocaleString()}</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={COLORS[entry.name] || '#94a3b8'} />
                ))}
              </Pie>
              <Tooltip formatter={(val) => `₹${val}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
            {Object.entries(summary).map(([cat, amt]) => (
              <div key={cat} style={{
                background: '#f8fafc', border: '1px solid #e2e8f0',
                borderRadius: '8px', padding: '8px 12px', fontSize: '13px'
              }}>
                {ICONS[cat] || '💸'} {cat} — <strong>₹{amt}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expense list */}
      {expenses.length > 0 && (
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Recent Expenses</h2>
          {expenses.map(e => (
            <div key={e.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 0', borderBottom: '1px solid #f1f5f9'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '20px' }}>{ICONS[e.category] || '💸'}</span>
                <div>
                  <p style={{ fontSize: '14px', fontWeight: 500 }}>{e.description}</p>
                  <p style={{ fontSize: '12px', color: '#94a3b8' }}>{e.category} · {e.date}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontWeight: 600, fontSize: '15px' }}>₹{e.amount}</span>
                <button
                  onClick={() => handleDelete(e.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#94a3b8' }}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {expenses.length === 0 && (
        <div style={{ textAlign: 'center', color: '#94a3b8', marginTop: '40px' }}>
          <p style={{ fontSize: '32px' }}>🧾</p>
          <p style={{ fontSize: '14px', marginTop: '8px' }}>No expenses yet. Add one above.</p>
        </div>
      )}
    </div>
  )
}