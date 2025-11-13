'use client'

import { useParams, useRouter } from 'next/navigation'
import { api } from '~/trpc/react'

export default function ParticipantDetailPage() {
  const params = useParams()
  const router = useRouter()
  const tournamentId = params.id as string
  const participantId = params.participantId as string

  // Используем тот же запрос, что и на странице результатов, но фильтруем по участнику
  const { data: resultsData, isLoading, error } = api.results.getTournamentResults.useQuery(
    { tournamentId },
    { enabled: !!tournamentId }
  )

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
          <span>Ошибка при загрузке данных участника: {error.message}</span>
        </div>
      </div>
    )
  }

  if (!resultsData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="alert alert-warning">
          <span>Данные турнира не найдены</span>
        </div>
      </div>
    )
  }

  const { participants } = resultsData
  
  // Находим конкретного участника
  const participant = participants.find(p => p.id === participantId)

  if (!participant) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="alert alert-warning">
          <span>Участник не найден</span>
        </div>
      </div>
    )
  }

  // Получаем матчи участника из отдельного запроса
  const { data: participantData } = api.results.getParticipantDetails.useQuery(
    { participantId },
    { enabled: !!participantId }
  )

  const matches = participantData?.matches || []

  const getResult = (match: any) => {
    if (!match.result) return '-'
    
    if (match.isPlayer1) {
      return match.result === 'PLAYER1_WIN' ? '1-0' :
             match.result === 'PLAYER2_WIN' ? '0-1' : '½-½'
    } else {
      return match.result === 'PLAYER1_WIN' ? '0-1' :
             match.result === 'PLAYER2_WIN' ? '1-0' : '½-½'
    }
  }

  const getPoints = (match: any) => {
    if (!match.result) return 0
    
    if (match.isPlayer1) {
      return match.result === 'PLAYER1_WIN' ? 1 :
             match.result === 'DRAW' ? 0.5 : 0
    } else {
      return match.result === 'PLAYER2_WIN' ? 1 :
             match.result === 'DRAW' ? 0.5 : 0
    }
  }

  const totalPoints = matches.reduce((sum, match) => sum + getPoints(match), 0)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-6">
        <button 
          onClick={() => router.push(`/tournaments/${tournamentId}/results`)}
          className="btn btn-ghost btn-sm mr-4"
        >
          ← Назад к результатам
        </button>
        <div>
          <h1 className="text-3xl font-bold">
            {participant.firstName} {participant.lastName}
          </h1>
          <p className="text-gray-600">Детальная статистика</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Основная информация */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h2 className="card-title">Информация</h2>
            <div className="space-y-4">
              <div>
                <label className="label">
                  <span className="label-text">Рейтинг</span>
                </label>
                <div className="text-2xl font-bold">{participant.rating}</div>
              </div>
              
              <div>
                <label className="label">
                  <span className="label-text">Накопленные очки</span>
                </label>
                <div className="text-2xl font-bold">{participant.points}</div>
              </div>
              
              <div>
                <label className="label">
                  <span className="label-text">Коэффициент Бухгольца</span>
                </label>
                <div className="text-xl font-mono">{participant.buchholz.toFixed(1)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Статистика по турам */}
        <div className="card bg-base-100 shadow-xl lg:col-span-2">
          <div className="card-body">
            <h2 className="card-title">Результаты по турам</h2>
            
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full">
                <thead>
                  <tr>
                    <th>Тур</th>
                    <th>Соперник</th>
                    <th>Рейтинг</th>
                    <th>Результат</th>
                    <th>Очки</th>
                  </tr>
                </thead>
                <tbody>
                  {matches.map((match) => (
                    <tr key={match.id}>
                      <td className="font-mono">{match.round.roundNumber}</td>
                      <td>
                        {match.opponent.firstName} {match.opponent.lastName}
                      </td>
                      <td>
                        <span className="badge badge-outline">
                          {match.opponent.rating}
                        </span>
                      </td>
                      <td>
                        <span className="font-mono">{getResult(match)}</span>
                      </td>
                      <td>
                        <span className="font-bold">{getPoints(match)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={4} className="text-right font-bold">Всего:</td>
                    <td className="font-bold">{totalPoints}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}