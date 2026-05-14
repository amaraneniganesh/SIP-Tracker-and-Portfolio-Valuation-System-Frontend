import './globals.css'
import { AuthProvider } from './context/AuthContext'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-[#F4F6F9] text-gray-800 font-sans m-0 p-0 overflow-hidden">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}