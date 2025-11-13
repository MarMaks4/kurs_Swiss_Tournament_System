'use client'

import { useParams, useRouter } from 'next/navigation'
import { api } from '~/trpc/react'
import Link from 'next/link'

export default function ResultsPage() {
  const params = useParams()
  const router = useRouter()
  const tournamentId = params.id as string

  const { data: results, isPending, error } = api.results.getTournamentResults.useQuery(
    { tournamentId },
    { enabled: !!tournamentId }
  )

  if (isPending) {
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
          <span>Ошибка при загрузке результатов: {error.message}</span>
        </div>
      </div>
    )
  }

  if (!results) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="alert alert-warning">
          <span>Результаты не найдены</span>
        </div>
      </div>
    )
  }

  const { tournament, participants } = results

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Заголовок и навигация */}
      <div className="flex items-center mb-6">
        <button 
          onClick={() => router.push(`/tournaments/${tournamentId}`)}
          className="btn btn-ghost btn-sm mr-4"
        >
          ← Назад к турниру
        </button>
        <div>
          <h1 className="text-3xl font-bold">Результаты турнира</h1>
          <p className="text-gray-600">{tournament.name}</p>
        </div>
      </div>

      {/* Статистика турнира */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Участников</div>
          <div className="stat-value">{participants.length}</div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Завершено туров</div>
          <div className="stat-value">
            {tournament.rounds.filter(r => r.isCompleted).length}/{tournament.roundsCount}
          </div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Статус</div>
          <div className="stat-value text-lg">
            {tournament.isCompleted ? 'Завершен' : 'Активный'}
          </div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Лидер</div>
          <div className="stat-value text-sm">
            {participants[0]?.firstName} {participants[0]?.lastName}
          </div>
        </div>
      </div>

      {/* Таблица результатов */}
      <div className="card bg-base-100 shadow-xl mb-8">
        <div className="card-body">
          <h2 className="card-title">Итоговая таблица</h2>
          
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>Место</th>
                  <th>Участник</th>
                  <th>Рейтинг</th>
                  <th>Очки</th>
                  <th>Коэф. Бухгольца</th>
                  <th>Детали</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((participant, index) => (
                  <tr key={participant.id}>
                    <td>
                      <div className="flex items-center gap-2 w-16">
                      <div className="font-bold text-lg w-6 text-right">{index + 1}</div>
                      {index < 3 && (
                        <div className="text-2xl text-yellow-500">
                          {index === 0 && '🥇'}
                          {index === 1 && '🥈'}
                          {index === 2 && '🥉'}
                        </div>
                      )}
                      </div>
                    </td>
                    <td>
                      <div className="font-semibold">
                        {participant.firstName} {participant.lastName}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-outline">
                        {participant.rating}
                      </span>
                    </td>
                    <td>
                      <span className="font-bold text-lg">
                        {participant.points}
                      </span>
                    </td>
                    <td>
                      <span className="font-mono">
                        {participant.buchholz.toFixed(1)}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/tournaments/${tournamentId}/participants/${participant.id}`}
                        className="btn btn-ghost btn-sm"
                      >
                        Подробнее
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Пояснение к коэффициентам */}
      <div className="card bg-base-200 shadow-xl">
        <div className="card-body">
          <h3 className="card-title">О коэффициенте Бухгольца</h3>
          <p>
            Коэффициент Бухгольца — это сумма очков всех соперников, с которыми играл участник. 
            Используется как дополнительный показатель для определения мест при равенстве очков.
          </p>
          <div className="text-sm opacity-75">
            <strong>Формула:</strong> Buchholz = ∑(очки соперников)
          </div>
        </div>
      </div>
    </div>
  )
}