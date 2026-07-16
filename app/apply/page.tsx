'use client'

import { useEffect, useState } from 'react'

type College = { id: string; name: string }

const PRODUCTS = ['Global Volunteer', 'Global Talent', 'Global Teacher', 'Partnership', 'Other']

export default function ApplyPage() {
  const [colleges, setColleges] = useState<College[]>([])
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    college: '',
    productInterest: PRODUCTS[0],
    message: '',
  })
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [result, setResult] = useState<{ territory?: string; error?: string } | null>(null)

  useEffect(() => {
    fetch('/api/colleges?limit=1000&sort=name')
      .then((res) => res.json())
      .then((data) => setColleges(data?.docs || []))
      .catch(() => setColleges([]))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('submitting')
    setResult(null)

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        setStatus('error')
        setResult({ error: data?.error || 'Something went wrong. Please try again.' })
        return
      }

      setStatus('success')
      setResult({ territory: data.territory })
      setForm({ fullName: '', email: '', phone: '', college: '', productInterest: PRODUCTS[0], message: '' })
    } catch {
      setStatus('error')
      setResult({ error: 'Could not reach the server. Please try again.' })
    }
  }

  return (
    <main style={styles.page}>
      <div style={styles.card}>
        <p style={styles.eyebrow}>Get to Know More</p>
        <h1 style={styles.title}>Tell us about you</h1>
        <p style={styles.subtitle}>
          Fill this in and your Local Committee will reach out — we automatically route your
          submission based on your college.
        </p>

        {status === 'success' && result ? (
          <div style={styles.successBox}>
            <strong>Thanks — you&apos;re in!</strong>
            <p style={{ margin: '8px 0 0', color: '#3a5a4f' }}>
              Your submission was routed to <strong>{result.territory}</strong>. Someone from that
              team will be in touch soon.
            </p>
            <button style={styles.linkButton} onClick={() => setStatus('idle')}>
              Submit another response
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            <label style={styles.label}>
              Full name
              <input
                required
                style={styles.input}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Jane Doe"
              />
            </label>

            <label style={styles.label}>
              Email
              <input
                required
                type="email"
                style={styles.input}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jane@example.com"
              />
            </label>

            <label style={styles.label}>
              Phone
              <input
                required
                style={styles.input}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+977-98XXXXXXXX"
              />
            </label>

            <label style={styles.label}>
              College
              <input
                required
                list="college-options"
                style={styles.input}
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                placeholder="Start typing your college name"
              />
              <datalist id="college-options">
                {colleges.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </label>

            <label style={styles.label}>
              What are you interested in?
              <select
                style={styles.input}
                value={form.productInterest}
                onChange={(e) => setForm({ ...form, productInterest: e.target.value })}
              >
                {PRODUCTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <label style={styles.label}>
              Message (optional)
              <textarea
                style={{ ...styles.input, minHeight: 90, resize: 'vertical' as const }}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Anything you'd like us to know"
              />
            </label>

            {status === 'error' && result?.error && <p style={styles.errorText}>{result.error}</p>}

            <button type="submit" disabled={status === 'submitting'} style={styles.submitButton}>
              {status === 'submitting' ? 'Submitting…' : 'Submit'}
            </button>
          </form>
        )}
      </div>
    </main>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: '#0f2a26',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
  },
  card: {
    width: '100%',
    maxWidth: 480,
    background: '#fffdf8',
    borderRadius: 16,
    padding: '36px 32px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
  },
  eyebrow: {
    textTransform: 'uppercase',
    letterSpacing: '0.12em',
    fontSize: 12,
    fontWeight: 700,
    color: '#c98a3e',
    margin: 0,
  },
  title: {
    fontSize: 28,
    margin: '8px 0 6px',
    color: '#0f2a26',
  },
  subtitle: {
    color: '#5b6b66',
    fontSize: 14,
    lineHeight: 1.5,
    margin: '0 0 24px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    fontSize: 13,
    fontWeight: 600,
    color: '#33413d',
  },
  input: {
    fontSize: 15,
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #d8d2c4',
    outline: 'none',
    fontWeight: 400,
    fontFamily: 'inherit',
    color: '#0f2a26',
    background: '#fff',
  },
  submitButton: {
    marginTop: 8,
    padding: '12px 16px',
    borderRadius: 8,
    border: 'none',
    background: '#c98a3e',
    color: '#fff',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  successBox: {
    background: '#eaf3ee',
    border: '1px solid #bcdccb',
    borderRadius: 10,
    padding: '18px 20px',
    color: '#1f4a3a',
  },
  linkButton: {
    marginTop: 14,
    background: 'none',
    border: 'none',
    color: '#1f6b4a',
    fontWeight: 700,
    cursor: 'pointer',
    padding: 0,
    textDecoration: 'underline',
  },
  errorText: {
    color: '#b3261e',
    fontSize: 13,
    margin: 0,
  },
}
