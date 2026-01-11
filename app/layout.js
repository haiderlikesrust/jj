import './globals.css'

export const metadata = {
  title: 'ASCII Animation',
  description: 'ASCII art animation',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
