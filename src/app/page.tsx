'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { api } from '~/trpc/react'
import TournamentCard from './_components/tournament/TournamentCard'
import Link from 'next/link'

export default function HomePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  // Получаем список турниров только для авторизованных пользователей
  const { data: tournaments, isPending, error } = api.tournament.getAll.useQuery(undefined, {
    enabled: status === 'authenticated',
  })

  // Если пользователь не авторизован, перенаправляем на страницу входа
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/auth/login')
    }
  }, [status])

  // Показываем индикатор загрузки при проверке авторизации или загрузке турниров
  const isOverallLoading = status === 'loading' || (status === 'authenticated' && isPending)
  if (isOverallLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="loading loading-spinner loading-lg"></div>
      </div>
    )
  }

  // Обработка ошибок загрузки турниров
  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="alert alert-error">
          <span>Ошибка при загрузке турниров: {error.message}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Мои турниры</h1>
        <Link href="/tournaments/new" className="btn btn-primary">
          Создать турнир
        </Link>
      </div>

      {/* Состояние когда турниров нет */}
      {tournaments?.length === 0 ? (
        <div className="text-center py-12">
          <div className="max-w-md mx-auto">
            <h2 className="text-2xl font-semibold mb-4">Турниров пока нет</h2>
            <p className="text-gray-600 mb-6">
              Создайте свой первый турнир по швейцарской системе
            </p>
            <Link href="/tournaments/new" className="btn btn-primary btn-lg">
              Создать первый турнир
            </Link>
          </div>
        </div>
      ) : (
        /* Сетка турниров */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tournaments?.map((tournament) => (
            <TournamentCard key={tournament.id} tournament={tournament} />
          ))}
        </div>
      )}
    </div>
  )
}