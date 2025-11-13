import { z } from 'zod'
import { router, protectedProcedure } from '../trpc'
import { db } from '~/server/db'

export const roundRouter = router({

// Создание нового тура (раунда) с автоматической жеребьевкой
create: protectedProcedure
  .input(z.object({ tournamentId: z.string() }))
  .mutation(async ({ ctx, input }) => {
    return await db.$transaction(async (tx) => {
      const tournament = await tx.tournament.findFirst({
        where: {
          id: input.tournamentId,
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
      })

      if (!tournament) {
        throw new Error('Турнир не найден')
      }

      if (tournament.participants.length < 2) {
        throw new Error('Недостаточно участников для проведения тура')
      }

      const currentRoundNumber = tournament.currentRound + 1

      if (currentRoundNumber > tournament.roundsCount) {
        throw new Error('Достигнуто максимальное количество туров')
      }

      const participants = [...tournament.participants]
        .sort((a, b) => b.points - a.points || b.rating - a.rating)

      const matches = []
      const usedPlayers = new Set<string>()

      for (let i = 0; i < participants.length; i++) {
        const currentParticipant = participants[i]
        if (!currentParticipant || usedPlayers.has(currentParticipant.id)) continue

        let opponentFound = false
        
        for (let j = i + 1; j < participants.length; j++) {
          const opponentParticipant = participants[j]
          if (!opponentParticipant || usedPlayers.has(opponentParticipant.id)) continue
          
          const havePlayed = tournament.rounds.some(round =>
            round.matches.some(match =>
              (match.player1Id === currentParticipant.id && match.player2Id === opponentParticipant.id) ||
              (match.player1Id === opponentParticipant.id && match.player2Id === currentParticipant.id)
            )
          )

          if (!havePlayed) {
            matches.push({
              player1Id: currentParticipant.id,
              player2Id: opponentParticipant.id,
              boardNumber: matches.length + 1,
            })
            usedPlayers.add(currentParticipant.id)
            usedPlayers.add(opponentParticipant.id)
            opponentFound = true
            break
          }
        }

        // Если не нашли соперника, оставляем без пары
        if (!opponentFound) {
          // Участник получает техническую победу
          await tx.participant.update({
            where: { id: currentParticipant.id },
            data: { points: { increment: 1 } },
          })
          usedPlayers.add(currentParticipant.id)
        }
      }

      // Создаем тур
      const round = await tx.round.create({
        data: {
          roundNumber: currentRoundNumber,
          tournamentId: input.tournamentId,
          matches: {
            create: matches,
          },
        },
        include: {
          matches: {
            include: {
              player1: true,
              player2: true,
            },
          },
        },
      })

      // Обновляем текущий тур турнира
      await tx.tournament.update({
        where: { id: input.tournamentId },
        data: { currentRound: currentRoundNumber },
      })

      return round
    })
  }),

  // Получить тур с матчами
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const round = await db.round.findFirst({
        where: { id: input.id },
        include: {
          matches: {
            include: {
              player1: true,
              player2: true,
            },
            orderBy: {
              boardNumber: 'asc',
            },
          },
          tournament: true,
        },
      })
      return round
    }),

  // Ввести результат матча
  submitResult: protectedProcedure
    .input(
      z.object({
        matchId: z.string(),
        result: z.enum(['PLAYER1_WIN', 'PLAYER2_WIN', 'DRAW']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const match = await db.match.findFirst({
        where: { id: input.matchId },
        include: {
          round: {
            include: {
              tournament: true,
            },
          },
        },
      })

      if (!match) {
        throw new Error('Матч не найден')
      }

      // Обновляем результат матча
      await db.match.update({
        where: { id: input.matchId },
        data: { result: input.result },
      })

      // Обновляем очки участников
      const points = {
        PLAYER1_WIN: { player1: 1, player2: 0 },
        PLAYER2_WIN: { player1: 0, player2: 1 },
        DRAW: { player1: 0.5, player2: 0.5 },
      }[input.result]

      await db.participant.update({
        where: { id: match.player1Id },
        data: { points: { increment: points.player1 } },
      })

      await db.participant.update({
        where: { id: match.player2Id },
        data: { points: { increment: points.player2 } },
      })

      return { success: true }
    }),

  // Завершить тур
  completeRound: protectedProcedure
    .input(z.object({ roundId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const round = await db.round.findFirst({
        where: { id: input.roundId },
        include: {
          matches: true,
          tournament: true,
        },
      })

      if (!round) {
        throw new Error('Тур не найден')
      }

      // Проверяем, что все матчи завершены
      const incompleteMatches = round.matches.filter(match => !match.result)
      if (incompleteMatches.length > 0) {
        throw new Error('Не все матчи завершены')
      }

      // Помечаем тур как завершенный
      await db.round.update({
        where: { id: input.roundId },
        data: { isCompleted: true },
      })

      // Проверяем, завершен ли турнир
      const tournament = await db.tournament.findFirst({
        where: { id: round.tournamentId },
        include: {
          rounds: true,
        },
      })

      if (tournament && tournament.roundsCount === tournament.currentRound) {
        await db.tournament.update({
          where: { id: round.tournamentId },
          data: { isCompleted: true },
        })
      }

      return { success: true }
    }),
})