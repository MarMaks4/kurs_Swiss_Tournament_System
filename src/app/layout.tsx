import "~/styles/globals.css";
import { Inter } from 'next/font/google'
import { AuthProvider } from './_components/providers/AuthProvider'
import Navbar from './_components/common/Navbar'
import { TRPCProvider } from '~/trpc/react'

// Настройка шрифта Inter с поддержкой латиницы и кириллицы
const inter = Inter({ subsets: ['latin', 'cyrillic'] })

// Метаданные для SEO и отображения в браузере
export const metadata = {
  title: 'Swiss Tournament System',
  description: 'Система проведения турниров по швейцарской системе',
}

// Корневой layout компонент для всего приложения
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru">
      <body className={inter.className}>
        <TRPCProvider>
          <AuthProvider>
            <div className="min-h-screen bg-base-200">
              <Navbar />
              <main>{children}</main>
            </div>
          </AuthProvider>
        </TRPCProvider>
      </body>
    </html>
  )
}