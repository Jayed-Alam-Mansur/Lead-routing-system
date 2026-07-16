import React from 'react'

export const metadata = {
  title: 'Get to Know More — Application',
  description: 'Apply / get in touch — leads are auto-routed to your Local Committee',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif' }}>{children}</body>
    </html>
  )
}
