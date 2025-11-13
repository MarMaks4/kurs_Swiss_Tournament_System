import { z } from 'zod'
import { router, protectedProcedure } from '../trpc'
import { db } from '~/server/db'

// Роутер для управления участниками турниров
export const participantRouter = router({
  
  // Добавление нового участника в турнир
  add: protectedProcedure
    .input(
      z.object({
        tournamentId: z.string(),
        firstName: z.string().min(1, 'Имя обязательно'),
        lastName: z.string().min(1, 'Фамилия обязательна'),
        rating: z.number().min(0).default(0),
      })
    )
    // Создаем нового участника в базе данных
    .mutation(async ({ ctx, input }) => {
      const participant = await db.participant.create({
        data: {
          firstName: input.firstName,
          lastName: input.lastName,
          rating: input.rating,
          tournamentId: input.tournamentId,
        },
      })
      return participant
    }),

  // Удаление участника по ID
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await db.participant.delete({
        where: {
          id: input.id,
        },
      })
      return { success: true }
    }),

  // Получение списка участников конкретного турнира
  getByTournament: protectedProcedure
    .input(z.object({ tournamentId: z.string() }))
    .query(async ({ ctx, input }) => {
      const participants = await db.participant.findMany({
        where: {
          tournamentId: input.tournamentId,
        },
        // Сортируем участников по убыванию очков, затем по убыванию рейтинга
        orderBy: [
          { points: 'desc' },
          { rating: 'desc' },
        ],
      })
      return participants
    }),

  // Обновление данных участника
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        rating: z.number().min(0),
      })
    )
    // Обновляем данные участника в базе данных
    .mutation(async ({ ctx, input }) => {
      const participant = await db.participant.update({
        where: { id: input.id },
        data: {
          firstName: input.firstName,
          lastName: input.lastName,
          rating: input.rating,
        },
      })
      return participant
    }),
})