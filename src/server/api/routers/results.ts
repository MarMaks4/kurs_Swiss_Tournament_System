import { z } from 'zod'
import { router, protectedProcedure } from '../trpc'
import { db } from '~/server/db'
 
export const resultsRouter = router({
  
  // Получение результатов турнира с расчетом коэффициентов Бухгольца
  getTournamentResults: protectedProcedure
    .input(z.object({ tournamentId: z.string() }))
    .query(async ({ ctx, input }) => {
      const tournament = await db.tournament.findFirst({
        where: {
          id: input.tournamentId,
          ownerId: ctx.session.user.id,
        },
        include: {
          participants: {
            include: {
              matchesAsPlayer1: {
                include: {
                  player2: true,
                },
              },
              matchesAsPlayer2: {
                include: {
                  player1: true,
                },
              },
            },
          },
          rounds: {
            include: {
              matches: true,
            },
          },
        },
      })

      if (!tournament) {
        throw new Error('Турнир не найден')
      }

      // Рассчитываем коэффициент Бухгольца для каждого участника
      const participantsWithBuchholz = tournament.participants.map(participant => {
        // Находим всех соперников
        const opponents: Array<{ id: string; points: number }> = []

        // Матчи где участник был player1
        participant.matchesAsPlayer1.forEach(match => {
          if (match.player2) {
            opponents.push({
              id: match.player2.id,
              points: match.player2.points,
            })
          }
        })

        // Матчи где участник был player2
        participant.matchesAsPlayer2.forEach(match => {
          if (match.player1) {
            opponents.push({
              id: match.player1.id,
              points: match.player1.points,
            })
          }
        })

        // Сумма очков всех соперников (коэффициент Бухгольца)
        const buchholz = opponents.reduce((sum, opponent) => sum + opponent.points, 0)

        return {
          ...participant,
          buchholz,
        }
      })

      // Сортируем по очкам, затем по коэффициенту Бухгольца, затем по рейтингу
      const sortedParticipants = participantsWithBuchholz.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points
        if (b.buchholz !== a.buchholz) return b.buchholz - a.buchholz
        return b.rating - a.rating
      })

      return {
        tournament,
        participants: sortedParticipants,
      }
    }),

  // Получение детальной информации по конкретному участнику
  getParticipantDetails: protectedProcedure
    .input(z.object({ participantId: z.string() }))
    .query(async ({ ctx, input }) => {
      const participant = await db.participant.findFirst({
        where: { id: input.participantId },
        include: {
          tournament: true,
          matchesAsPlayer1: {
            include: {
              player2: true,
              round: true,
            },
            orderBy: {
              round: {
                roundNumber: 'asc',
              },
            },
          },
          matchesAsPlayer2: {
            include: {
              player1: true,
              round: true,
            },
            orderBy: {
              round: {
                roundNumber: 'asc',
              },
            },
          },
        },
      })

      if (!participant) {
        throw new Error('Участник не найден')
      }

      // Объединяем все матчи в один массив
      const allMatches = [
        ...participant.matchesAsPlayer1.map(match => ({
          ...match,
          isPlayer1: true,
          opponent: match.player2,
        })),
        ...participant.matchesAsPlayer2.map(match => ({
          ...match,
          isPlayer1: false,
          opponent: match.player1,
        })),
      ].sort((a, b) => a.round.roundNumber - b.round.roundNumber)

      return {
        participant,
        matches: allMatches,
      }
    }),
})