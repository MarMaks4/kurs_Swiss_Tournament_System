import Link from 'next/link'
import { type TournamentWithParticipants } from '~/types/prisma'

// Определение интерфейса для пропсов компонента
interface TournamentCardProps {
  tournament: TournamentWithParticipants
}

// Компонент карточки турнира для отображения основной информации
export default function TournamentCard({ tournament }: TournamentCardProps) {

  // Подсчет количества завершенных раундов турнира
  const completedRounds = tournament.rounds.filter(round => round.isCompleted).length
  
  return (
    /* 
      Карточка с базовыми стилями DaisyUI:
      - bg-base-100: белый фон
      - shadow-xl: тень средней глубины
      - hover:shadow-2xl: увеличение тени при наведении для интерактивности
      - transition-shadow: плавная анимация изменения тени
    */
    <div className="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
      <div className="card-body">
        <h2 className="card-title">{tournament.name}</h2>
        
        {tournament.description && (
          <p className="text-gray-600">{tournament.description}</p>
        )}
        
        {/*
          Сетка для отображения статистики турнира:
          - grid-cols-2: две колонки на всех размерах экрана
          - gap-4: отступы между элементами
          - mt-4: отступ сверху
        */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="stat p-0">
            <div className="stat-title">Участников</div>
            <div className="stat-value text-lg">{tournament.participants.length}</div>
          </div>

          {/* Статистика: прогресс по раундам */}
          <div className="stat p-0">
            <div className="stat-title">Туров</div>
            <div className="stat-value text-lg">
              {completedRounds}/{tournament.roundsCount}
            </div>
          </div>
        </div>

        {/*
          Нижняя часть карточки с действиями:
          - justify-between: равномерное распределение по ширине
          - items-center: вертикальное выравнивание по центру
        */}
        <div className="card-actions justify-between items-center mt-4">
          <div className="text-sm text-gray-500">
            Создан: {new Date(tournament.createdAt).toLocaleDateString('ru-RU')}
          </div>
          
          <div className="flex gap-2">
            <Link 
              href={`/tournaments/${tournament.id}`}
              className="btn btn-primary btn-sm"
            >
              Открыть
            </Link>
            
            {!tournament.isCompleted && (
              <Link 
                href={`/tournaments/${tournament.id}/rounds`}
                className="btn btn-outline btn-sm"
              >
                Продолжить
              </Link>
            )}
          </div>
        </div>

        {tournament.isCompleted && (
          <div className="badge badge-success gap-2 mt-2">
            Завершен
          </div>
        )}
      </div>
    </div>
  )
}