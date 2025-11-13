'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api } from '~/trpc/react'
import { MatchResult } from '@prisma/client'

export default function RoundsPage() {
  const params = useParams()
  const router = useRouter()
  const tournamentId = params.id as string
  const utils = api.useUtils()

  const [expandedRound, setExpandedRound] = useState<string | null>(null)

  // Получаем данные турнира
  const { data: tournament, isLoading: tournamentLoading, refetch: refetchTournament } = api.tournament.getById.useQuery(
    { id: tournamentId },
    { enabled: !!tournamentId }
  )

  // Мутации для работы с турами
  const createRound = api.round.create.useMutation({
    onSuccess: async () => {
      await refetchTournament()
      await utils.tournament.getAll.invalidate()
    },
  })

  const submitResult = api.round.submitResult.useMutation({
    onSuccess: async () => {
      await refetchTournament()
      await utils.tournament.getAll.invalidate() 
      await utils.results.getTournamentResults.invalidate({ tournamentId })
    },
  })

  const completeRound = api.round.completeRound.useMutation({
    onSuccess: async () => {
      await refetchTournament()
      await utils.tournament.getAll.invalidate()
      await utils.results.getTournamentResults.invalidate({ tournamentId })
    },
  })

  const handleCreateRound = () => {
    if (!tournament) return
    
    if (tournament.participants.length < 2) {
      alert('Для проведения тура нужно минимум 2 участника')
      return
    }

    if (tournament.currentRound >= tournament.roundsCount) {
      alert('Достигнуто максимальное количество туров')
      return
    }

    const currentRound = tournament.rounds.find(r => r.roundNumber === tournament.currentRound)
    if (currentRound && !currentRound.isCompleted) {
      alert('Завершите текущий тур перед созданием нового')
      return
    }

    createRound.mutate({ tournamentId })
  }

  const handleSubmitResult = (matchId: string, result: MatchResult) => {
    submitResult.mutate({ matchId, result })
  }

  const handleCompleteRound = (roundId: string) => {
    if (confirm('Завершить тур? После завершения нельзя будет изменить результаты.')) {
      completeRound.mutate({ roundId })
    }
  }

  if (tournamentLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="loading loading-spinner loading-lg"></div>
      </div>
    )
  }

  if (!tournament) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="alert alert-error">
          <span>Турнир не найден</span>
        </div>
      </div>
    )
  }

  const currentRound = tournament.rounds.find(r => r.roundNumber === tournament.currentRound)
  const canCreateNextRound = tournament.currentRound < tournament.roundsCount && 
    (!currentRound || currentRound.isCompleted)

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
          <h1 className="text-3xl font-bold">Управление турами</h1>
          <p className="text-gray-600">{tournament.name}</p>
        </div>
      </div>

      {/* Статус турнира */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Текущий тур</div>
          <div className="stat-value">{tournament.currentRound}/{tournament.roundsCount}</div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Участников</div>
          <div className="stat-value">{tournament.participants.length}</div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Статус</div>
          <div className="stat-value text-lg">
            {tournament.isCompleted ? 'Завершен' : 'Активный'}
          </div>
        </div>
        
        <div className="stat bg-base-100 rounded-lg shadow">
          <div className="stat-title">Следующий тур</div>
          <div className="stat-value text-lg">
            {canCreateNextRound ? 'Доступен' : 'Недоступен'}
          </div>
        </div>
      </div>

      {/* Создание следующего тура */}
      {canCreateNextRound && !tournament.isCompleted && (
        <div className="card bg-base-100 shadow-xl mb-8">
          <div className="card-body">
            <h2 className="card-title">Создать следующий тур</h2>
            <p>
              Тур #{tournament.currentRound + 1} будет создан автоматически с помощью жеребьевки 
              по швейцарской системе.
            </p>
            <div className="card-actions justify-end">
              <button
                onClick={handleCreateRound}
                className="btn btn-primary"
                disabled={createRound.isPending}
              >
                {createRound.isPending ? 'Жеребьевка...' : `Создать тур ${tournament.currentRound + 1}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Список туров */}
      <div className="space-y-6">
        {tournament.rounds.map((round) => (
          <div key={round.id} className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <div className="flex justify-between items-center mb-4">
                <h2 className="card-title">
                  Тур {round.roundNumber}
                  {round.isCompleted && (
                    <span className="badge badge-success ml-2">Завершен</span>
                  )}
                  {round.roundNumber === tournament.currentRound && !round.isCompleted && (
                    <span className="badge badge-warning ml-2">Текущий</span>
                  )}
                </h2>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => setExpandedRound(expandedRound === round.id ? null : round.id)}
                    className="btn btn-sm btn-ghost"
                  >
                    {expandedRound === round.id ? 'Скрыть' : 'Показать'} пары
                  </button>
                  
                  {!round.isCompleted && round.matches.length > 0 && (
                    <button
                      onClick={() => handleCompleteRound(round.id)}
                      className="btn btn-sm btn-success"
                      disabled={completeRound.isPending}
                    >
                      {completeRound.isPending ? 'Завершение...' : 'Завершить тур'}
                    </button>
                  )}
                </div>
              </div>

              {round.matches.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">Нет матчей в этом туре</p>
                </div>
              ) : (
                <>
                  {/* Статистика тура */}
                  <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                    <div className="text-center">
                      <div className="font-semibold">Всего матчей</div>
                      <div>{round.matches.length}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold">Завершено</div>
                      <div>{round.matches.filter(m => m.result).length}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold">Ожидают</div>
                      <div>{round.matches.filter(m => !m.result).length}</div>
                    </div>
                  </div>

                  {/* Список матчей */}
                  {expandedRound === round.id && (
                    <div className="overflow-x-auto">
                      <table className="table table-zebra w-full">
                        <thead>
                          <tr>
                            <th>Доска</th>
                            <th>Белые</th>
                            <th>Результат</th>
                            <th>Черные</th>
                            <th>Действия</th>
                          </tr>
                        </thead>
                        <tbody>
                          {round.matches.map((match) => (
                            <tr key={match.id}>
                              <td className="font-mono">{match.boardNumber}</td>
                              <td>
                                <div className="flex flex-col">
                                  <span className="font-semibold">
                                    {match.player1.firstName} {match.player1.lastName}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    Рейтинг: {match.player1.rating}
                                  </span>
                                </div>
                              </td>
                              <td>
                                {match.result ? (
                                  <span className="font-bold text-lg">
                                    {match.result === 'PLAYER1_WIN' && '1-0'}
                                    {match.result === 'PLAYER2_WIN' && '0-1'}
                                    {match.result === 'DRAW' && '½-½'}
                                  </span>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                              <td>
                                <div className="flex flex-col">
                                  <span className="font-semibold">
                                    {match.player2.firstName} {match.player2.lastName}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    Рейтинг: {match.player2.rating}
                                  </span>
                                </div>
                              </td>
                              <td>
                                {!match.result && !round.isCompleted ? (
                                  <div className="flex flex-wrap gap-1">
                                    <button
                                      onClick={() => handleSubmitResult(match.id, 'PLAYER1_WIN')}
                                      className="btn btn-xs btn-success"
                                      disabled={submitResult.isPending}
                                    >
                                      1-0
                                    </button>
                                    <button
                                      onClick={() => handleSubmitResult(match.id, 'DRAW')}
                                      className="btn btn-xs btn-warning"
                                      disabled={submitResult.isPending}
                                    >
                                      ½-½
                                    </button>
                                    <button
                                      onClick={() => handleSubmitResult(match.id, 'PLAYER2_WIN')}
                                      className="btn btn-xs btn-success"
                                      disabled={submitResult.isPending}
                                    >
                                      0-1
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-gray-500 text-sm">
                                    {round.isCompleted ? 'завершен' : 'в процессе'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}

              {createRound.error && round.roundNumber === tournament.currentRound + 1 && (
                <div className="alert alert-error mt-4">
                  <span>Ошибка при создании тура: {createRound.error.message}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {tournament.rounds.length === 0 && (
        <div className="text-center py-12">
          <div className="max-w-md mx-auto">
            <div className="text-6xl mb-4">⚔️</div>
            <h2 className="text-2xl font-semibold mb-4">Туры еще не созданы</h2>
            <p className="text-gray-600 mb-6">
              Создайте первый тур для проведения жеребьевки
            </p>
            <button
              onClick={handleCreateRound}
              className="btn btn-primary btn-lg"
              disabled={createRound.isPending || tournament.participants.length < 2}
            >
              {createRound.isPending ? 'Создание...' : 'Создать первый тур'}
            </button>
            
            {tournament.participants.length < 2 && (
              <div className="alert alert-warning mt-4">
                <span>Для создания тура нужно минимум 2 участника</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}