'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '~/trpc/react'

// Компонент страницы создания нового турнира
export default function NewTournamentPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    roundsCount: 5,
  })
  const utils = api.useUtils()
  // tRPC мутация для создания турнира
  const createTournament = api.tournament.create.useMutation({
    onSuccess: async (tournament) => {
      await utils.tournament.getAll.invalidate()
      router.push(`/tournaments/${tournament.id}`)
    },
  })

  // Обработчик отправки формы создания турнира
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createTournament.mutate(formData)
  }

  // Универсальный обработчик изменения полей формы
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      // Для поля roundsCount преобразуем значение в число, для остальных полей оставляем строкой
      [name]: name === 'roundsCount' ? parseInt(value) : value
    }))
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="flex items-center mb-6">
        <button 
          onClick={() => router.back()}
          className="btn btn-ghost btn-sm mr-4"
        >
          ← Назад
        </button>
        <h1 className="text-3xl font-bold">Создание турнира</h1>
      </div>

      {createTournament.error && (
        <div className="alert alert-error mb-6">
          <span>Ошибка: {createTournament.error.message}</span>
        </div>
      )}

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Поле Название турнира */}
            <div className="flex flex-col gap-2">
              <label className="label p-0">
                <span className="label-text font-medium">Название турнира</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Введите название турнира"
                className="input input-bordered w-full"
                required
              />
            </div>

            {/* Поле Описание */}
            <div className="flex flex-col gap-2">
              <label className="label p-0">
                <span className="label-text font-medium">Описание</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Описание турнира (необязательно)"
                className="textarea textarea-bordered w-full h-24"
              />
            </div>

            {/* Поле Количество туров */}
            <div className="flex flex-col gap-2">
              <label className="label p-0">
                <span className="label-text font-medium">Количество туров</span>
              </label>
              <select
                name="roundsCount"
                value={formData.roundsCount}
                onChange={handleChange}
                className="select select-bordered w-full"
              >
                <option value={3}>3 тура</option>
                <option value={5}>5 туров</option>
                <option value={7}>7 туров</option>
                <option value={9}>9 туров</option>
                <option value={11}>11 туров</option>
              </select>
              <div className="label p-0">
                <span className="label-text-alt text-gray-500">
                  Рекомендуемое количество туров: 5-7 для 8-16 участников
                </span>
              </div>
            </div>

            {/* Кнопки действий */}
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="btn btn-ghost"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={createTournament.isPending}
              >
                {createTournament.isPending ? 'Создание...' : 'Создать турнир'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}