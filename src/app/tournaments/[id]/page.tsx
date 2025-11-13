'use client'

import { useParams, useRouter } from 'next/navigation'
import { api } from '~/trpc/react'
import Link from 'next/link'

export default function TournamentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const tournamentId = params.id as string
  const utils = api.useUtils()

  const { data: tournament, isLoading, error } = api.tournament.getById.useQuery(
    { id: tournamentId },
    {
      enabled: !!tournamentId,
    }
  )

  const deleteTournament = api.tournament.delete.useMutation({
  onSuccess: async () => {
    await utils.tournament.getAll.invalidate()
    router.push('/')
  },
  onError: (error) => {
    console.error('Ошибка удаления турнира:', error)
    },
})

  const handleDelete = () => {
    if (confirm('Вы уверены, что хотите удалить этот турнир?')) {
      deleteTournament.mutate({ id: tournamentId })
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="loading loading-spinner loading-lg"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="alert alert-error">
          <span>Ошибка при загрузке турнира: {error.message}</span>
        </div>
      </div>
    )
  }

  if (!tournament) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="alert alert-warning">
          <span>Турнир не найден</span>
        </div>
      </div>
    )
  }

  const completedRounds = tournament.rounds.filter(round => round.isCompleted).length
  const isTournamentCompleted = tournament.isCompleted || completedRounds >= tournament.roundsCount
  const nextRound = isTournamentCompleted ? null : completedRounds + 1

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Заголовок и действия */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div className="flex items-center">
          <button 
            onClick={() => router.push('/')}
            className="btn btn-ghost btn-sm mr-4"
          >
            ← Назад
          </button>
          <div>
            <h1 className="text-3xl font-bold">{tournament.name}</h1>
            {tournament.description && (
              <p className="text-gray-600 mt-2">{tournament.description}</p>
            )}
          </div>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={handleDelete}
            className="btn btn-error btn-sm"
            disabled={deleteTournament.isPending}
          >
            {deleteTournament.isPending ? 'Удаление...' : 'Удалить'}
          </button>
        </div>
      </div>

      {/* Статистика турнира */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Участников</div>
          <div className="stat-value">{tournament.participants.length}</div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Туров</div>
          <div className="stat-value">
            {completedRounds}/{tournament.roundsCount}
          </div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Статус</div>
          <div className="stat-value text-lg">
            {isTournamentCompleted ? 'Завершен' : 'Активный'}
          </div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Создан</div>
          <div className="stat-value text-sm">
            {new Date(tournament.createdAt).toLocaleDateString('ru-RU')}
          </div>
        </div>
      </div>

      {/* Навигация по разделам турнира */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link 
          href={`/tournaments/${tournament.id}/participants`}
          className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer hover:scale-105 border-2 border-transparent hover:border-primary"
        >
          <div className="card-body text-center">
            <div className="text-5xl mb-4">👥</div>
            <h3 className="card-title justify-center text-xl">Участники</h3>
            <p className="text-gray-600">Добавить и управлять участниками</p>
            <div className="mt-2 text-sm text-primary font-semibold">
              {tournament.participants.length} участников
            </div>
          </div>
        </Link>

        <Link 
          href={`/tournaments/${tournament.id}/rounds`}
          className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer hover:scale-105 border-2 border-transparent hover:border-primary"
        >
          <div className="card-body text-center">
            <div className="text-5xl mb-4">⚔️</div>
            <h3 className="card-title justify-center text-xl">Туры</h3>
            <p className="text-gray-600">Жеребьевка и ввод результатов</p>
            <div className="mt-2 text-sm text-primary font-semibold">
              {completedRounds}/{tournament.roundsCount} завершено
            </div>
          </div>
        </Link>

        <Link 
          href={`/tournaments/${tournament.id}/results`}
          className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer hover:scale-105 border-2 border-transparent hover:border-primary"
        >
          <div className="card-body text-center">
            <div className="text-5xl mb-4">🏆</div>
            <h3 className="card-title justify-center text-xl">Результаты</h3>
            <p className="text-gray-600">Таблица и коэффициенты</p>
            <div className="mt-2 text-sm text-primary font-semibold">
              {isTournamentCompleted ? 'Турнир завершен' : 'Текущие результаты'}
            </div>
          </div>
        </Link>
      </div>

      {/* Быстрый обзор участников */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="flex justify-between items-center mb-4">
            <h2 className="card-title">Участники турнира</h2>
            <div className="badge badge-primary badge-lg">
              {tournament.participants.length} участников
            </div>
          </div>
          
          {tournament.participants.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">👥</div>
              <p className="text-gray-500 text-lg mb-6">Участники еще не добавлены</p>
              <Link 
                href={`/tournaments/${tournament.id}/participants`}
                className="btn btn-primary btn-lg"
              >
                Добавить первых участников
              </Link>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="table table-zebra">
                  <thead>
                    <tr>
                      <th className="text-lg">Имя</th>
                      <th className="text-lg">Фамилия</th>
                      <th className="text-lg">Рейтинг</th>
                      <th className="text-lg">Очки</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tournament.participants.slice(0, 5).map((participant) => (
                      <tr key={participant.id} className="hover:bg-base-200 transition-colors">
                        <td className="font-semibold">{participant.firstName}</td>
                        <td className="font-semibold">{participant.lastName}</td>
                        <td>
                          <span className="badge badge-outline badge-lg">
                            {participant.rating}
                          </span>
                        </td>
                        <td>
                          <span className="font-bold text-lg text-primary">
                            {participant.points}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {tournament.participants.length > 5 && (
                <div className="text-center mt-6">
                  <Link 
                    href={`/tournaments/${tournament.id}/participants`}
                    className="btn btn-outline btn-primary"
                  >
                    Показать всех участников ({tournament.participants.length})
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Прогресс турнира */}
      {tournament.participants.length > 0 && (
        <div className="card bg-base-100 shadow-xl mt-8">
          <div className="card-body">
            <h2 className="card-title">Прогресс турнира</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-semibold">Завершение туров:</span>
                  <span>{completedRounds} из {tournament.roundsCount}</span>
                </div>
                <progress 
                  className="progress progress-primary w-full" 
                  value={completedRounds} 
                  max={tournament.roundsCount}
                ></progress>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${isTournamentCompleted ? 'bg-gray-400' : 'bg-success'}`}></div>
                  <span>
                    {isTournamentCompleted 
                      ? 'Турнир завершен' 
                      : `Следующий тур: ${nextRound}`
                    }
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-primary rounded-full"></div>
                  <span>
                    Всего матчей: {Math.floor(tournament.participants.length * tournament.roundsCount / 2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}