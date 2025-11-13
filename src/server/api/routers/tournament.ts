import { z } from 'zod'
import { router, protectedProcedure } from '../trpc'
import { db } from '~/server/db'

export const tournamentRouter = router({
  // Получить все турниры пользователя
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const tournaments = await db.tournament.findMany({
      where: {
        ownerId: ctx.session.user.id,
      },
      include: {
        participants: true,
        rounds: {
          include: {
            matches: {
              include: {
                player1: true, 
                player2: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
    return tournaments
  }),

  // Создать новый турнир
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, 'Название обязательно'),
        description: z.string().optional(),
        roundsCount: z.number().min(1).max(20),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.session.user.id) {
        throw new Error('Пользователь не авторизован')
      }
      const tournament = await db.tournament.create({
        data: {
          name: input.name,
          description: input.description,
          roundsCount: input.roundsCount,
          ownerId: ctx.session.user.id,
        },
      })
      return tournament
    }),

  // Получить турнир по ID
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const tournament = await db.tournament.findFirst({
        where: {
          id: input.id,
          ownerId: ctx.session.user.id,
        },
        include: {
          participants: true,
          rounds: {
            include: {
              matches: {
                include: {
                  player1: true,
                  player2: true,
                },
              },
            },
            orderBy: {
              roundNumber: 'asc',
            },
          },
        },
      })
      
      if (!tournament) {
      throw new Error('Турнир не найден или у вас нет доступа')
    }
      return tournament
    }),

  // Удалить турнир
  delete: protectedProcedure
  .input(z.object({ id: z.string() }))
  .mutation(async ({ ctx, input }) => {
    return await db.$transaction(async (tx) => {
      // 1. Проверяем, что турнир существует и принадлежит пользователю
      const tournament = await tx.tournament.findFirst({
        where: {
          id: input.id,
          ownerId: ctx.session.user.id,
        },
      })

      if (!tournament) {
        throw new Error('Турнир не найден')
      }

      // 2. Удаляем все матчи через раунды
      const rounds = await tx.round.findMany({
        where: { tournamentId: input.id },
        select: { id: true }
      })

      const roundIds = rounds.map(round => round.id)

      // Удаляем все матчи в этих раундах
      await tx.match.deleteMany({
        where: {
          roundId: {
            in: roundIds
          }
        }
      })

      // 3. Удаляем все раунды турнира
      await tx.round.deleteMany({
        where: {
          tournamentId: input.id
        }
      })

      // 4. Удаляем всех участников турнира
      await tx.participant.deleteMany({
        where: {
          tournamentId: input.id
        }
      })

      // 5. Безопасно удаляем турнир
      await tx.tournament.delete({
        where: {
          id: input.id,
        },
      })

      return { success: true }
    })
  }),

})