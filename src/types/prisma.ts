import { Prisma } from '@prisma/client'

// Расширенный тип турнира с включенными связанными данными
// Использует Prisma GetPayload для типобезопасного включения отношений
export type TournamentWithParticipants = Prisma.TournamentGetPayload<{
  include: {
    participants: true                    // Включает всех участников турнира
    rounds: {                             // Включает все туры турнира
      include: {
        matches: {                        // Включает все матчи в каждом туре
          include: {
            player1: true                 // Включает данные первого игрока для каждого матча
            player2: true                 // Включает данные второго игрока для каждого матча
          }
        }
      }
    }
  }
}>

// Расширенный тип участника с включенными матчами
// Позволяет получить полную информацию о матчах участника с обеих сторон
export type ParticipantWithMatches = Prisma.ParticipantGetPayload<{
  include: {
    matchesAsPlayer1: true  // Включает все матчи, где участник был первым игроком (player1)
    matchesAsPlayer2: true  // Включает все матчи, где участник был вторым игроком (player2)
  }
}>

// Расширенный тип тура (раунда) с включенными матчами и данными игроков
// Используется для отображения полной информации о туре и его матчах
export type RoundWithMatches = Prisma.RoundGetPayload<{
  include: {
    matches: {
      include: {
        player1: true                   // Включает данные первого игрока для каждого матча
        player2: true                   // Включает данные второго игрока для каждого матча
      }
    }
  }
}>