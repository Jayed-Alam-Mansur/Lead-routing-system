import Link from 'next/link'

export default function Home() {
  return (
    <main style={{ maxWidth: 640, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
      <h1>Lead Routing Demo</h1>
      <p style={{ color: '#555' }}>
        Frontend form → backend API → database, with automatic college-to-territory routing.
      </p>
      <p>
        <Link href="/apply" style={{ color: '#2563eb', fontWeight: 600 }}>
          Go to the application form →
        </Link>
      </p>
      <p style={{ marginTop: 40 }}>
        <Link href="/admin" style={{ color: '#888' }}>
          Admin panel (manage colleges, territories, and view leads)
        </Link>
      </p>
    </main>
  )
}
