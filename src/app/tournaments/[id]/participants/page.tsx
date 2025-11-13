'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api } from '~/trpc/react'

interface ParticipantFormData {
  firstName: string
  lastName: string
  rating: number
}

export default function ParticipantsPage() {
  const params = useParams()
  const router = useRouter()
  const tournamentId = params.id as string
  const utils = api.useUtils()

  const [formData, setFormData] = useState<ParticipantFormData>({
    firstName: '',
    lastName: '',
    rating: 0,
  })
  const [editingParticipant, setEditingParticipant] = useState<string | null>(null)

  // Получаем данные турнира и участников
  const { data: tournament, isLoading: tournamentLoading } = api.tournament.getById.useQuery(
    { id: tournamentId },
    { enabled: !!tournamentId }
  )

  const { data: participants, refetch: refetchParticipants } = api.participant.getByTournament.useQuery(
    { tournamentId },
    { enabled: !!tournamentId }
  )

  // Мутации для добавления/удаления/обновления участников
  const addParticipant = api.participant.add.useMutation({
    onSuccess: async () => {
      await utils.participant.getByTournament.invalidate({ tournamentId })
      await utils.tournament.getById.invalidate({ id: tournamentId })
      await utils.tournament.getAll.invalidate()
      setFormData({ firstName: '', lastName: '', rating: 0 })
    },
  })

  const updateParticipant = api.participant.update.useMutation({
    onSuccess: async () => {
      await utils.participant.getByTournament.invalidate({ tournamentId })
      await utils.tournament.getById.invalidate({ id: tournamentId })
      setEditingParticipant(null)
      setFormData({ firstName: '', lastName: '', rating: 0 })
    },
  })

  const deleteParticipant = api.participant.delete.useMutation({
    onSuccess: async () => {
      await utils.participant.getByTournament.invalidate({ tournamentId })
      await utils.tournament.getById.invalidate({ id: tournamentId })
      await utils.tournament.getAll.invalidate()
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (editingParticipant) {
      updateParticipant.mutate({
        id: editingParticipant,
        ...formData,
      })
    } else {
      addParticipant.mutate({
        tournamentId,
        ...formData,
      })
    }
  }

  const handleEdit = (participant: any) => {
    setEditingParticipant(participant.id)
    setFormData({
      firstName: participant.firstName,
      lastName: participant.lastName,
      rating: participant.rating,
    })
  }

  const handleCancelEdit = () => {
    setEditingParticipant(null)
    setFormData({ firstName: '', lastName: '', rating: 0 })
  }

  const handleDelete = (participantId: string) => {
    if (confirm('Вы уверены, что хотите удалить этого участника?')) {
      deleteParticipant.mutate({ id: participantId })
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
          <h1 className="text-3xl font-bold">Участники турнира</h1>
          <p className="text-gray-600">{tournament.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Форма добавления/редактирования */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h2 className="card-title">
              {editingParticipant ? 'Редактировать участника' : 'Добавить участника'}
            </h2>

            {(addParticipant.error || updateParticipant.error) && (
              <div className="alert alert-error">
                <span>Ошибка: {(addParticipant.error || updateParticipant.error)?.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Поле Имя */}
              <div className="flex flex-col gap-2">
                <label className="label p-0">
                  <span className="label-text font-medium">Имя *</span>
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  placeholder="Введите имя"
                  className="input input-bordered w-full"
                  required
                />
              </div>

              {/* Поле Фамилия */}
              <div className="flex flex-col gap-2">
                <label className="label p-0">
                  <span className="label-text font-medium">Фамилия *</span>
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  placeholder="Введите фамилию"
                  className="input input-bordered w-full"
                  required
                />
              </div>

              {/* Поле Рейтинг */}
              <div className="flex flex-col gap-2">
                <label className="label p-0">
                  <span className="label-text font-medium">Рейтинг</span>
                </label>
                <input
                  type="number"
                  name="rating"
                  value={formData.rating}
                  onChange={(e) => setFormData(prev => ({ ...prev, rating: parseInt(e.target.value) || 0 }))}
                  placeholder="Рейтинг участника"
                  className="input input-bordered w-full"
                  min="0"
                />
              </div>

              {/* Кнопки действий */}
              <div className="flex justify-end gap-3 pt-4">
                {editingParticipant && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="btn btn-ghost"
                  >
                    Отмена
                  </button>
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={addParticipant.isPending || updateParticipant.isPending}
                >
                  {editingParticipant 
                    ? (updateParticipant.isPending ? 'Сохранение...' : 'Сохранить')
                    : (addParticipant.isPending ? 'Добавление...' : 'Добавить')
                  }
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Список участников */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h2 className="card-title">
              Список участников ({participants?.length || 0})
            </h2>

            {participants?.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-6xl mb-4">👥</div>
                <p className="text-gray-500">Участники еще не добавлены</p>
                <p className="text-sm text-gray-400 mt-2">
                  Добавьте участников используя форму слева
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table table-zebra">
                  <thead>
                    <tr>
                      <th>Имя</th>
                      <th>Фамилия</th>
                      <th>Рейтинг</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participants?.map((participant) => (
                      <tr key={participant.id}>
                        <td className="font-medium">{participant.firstName}</td>
                        <td>{participant.lastName}</td>
                        <td>
                          <span className="badge badge-outline">
                            {participant.rating}
                          </span>
                        </td>
                        <td>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(participant)}
                              className="btn btn-sm btn-outline"
                              disabled={deleteParticipant.isPending}
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDelete(participant.id)}
                              className="btn btn-sm btn-error btn-outline"
                              disabled={deleteParticipant.isPending}
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Статистика */}
            {participants && participants.length > 0 && (
              <div className="mt-6 p-4 bg-base-200 rounded-lg">
                <h3 className="font-semibold mb-2">Статистика участников</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Средний рейтинг:</span>
                    <span className="ml-2 font-medium">
                      {Math.round(participants.reduce((sum, p) => sum + p.rating, 0) / participants.length)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Максимальный рейтинг:</span>
                    <span className="ml-2 font-medium">
                      {Math.max(...participants.map(p => p.rating))}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Предупреждение о минимальном количестве участников */}
            {participants && participants.length < 4 && (
              <div className="alert alert-warning mt-4">
                <span>
                  Для проведения турнира рекомендуется минимум 4 участника. 
                  Сейчас: {participants.length}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}