'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'

export default function Navbar() {
  const { data: session, status } = useSession()

  const handleSignOut = async () => {
    try {
      await signOut({ callbackUrl: '/' })
    } catch (error) {
      console.error('Ошибка при выходе:', error)
    }
  }

  if (status === "loading") {
    return (
      <div className="navbar bg-base-100 shadow-lg">
        <div className="flex-1">
          <div className="skeleton h-8 w-32"></div>
        </div>
        <div className="flex-none gap-4">
          <div className="skeleton h-8 w-24"></div>
          <div className="skeleton h-8 w-24"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="navbar bg-base-100 shadow-lg">
      {/* Логотип и название */}
      <div className="flex-1">
        <Link href="/" className="btn btn-ghost text-xl">
          🏆 Swiss System
        </Link>
      </div>

      {/* Основная навигация */}
      <div className="flex-none">
        <div className="flex items-center gap-4">
          <Link href="/" className="btn btn-ghost">
            Мои турниры
          </Link>
          <Link href="/tournaments/new" className="btn btn-ghost">
            Создать турнир
          </Link>
          
          {/* Блок авторизации */}
          {session ? (
            <div className="flex items-center gap-4">
              <span className="text-sm">
                {session.user?.name || session.user?.email}
              </span>
              <button 
                onClick={handleSignOut}
                className="btn btn-outline btn-sm"
              >
                Выйти
              </button>
            </div>
          ) : (
            <Link href="/auth/login" className="btn btn-primary">
              Войти
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}