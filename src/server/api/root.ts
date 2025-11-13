import { router } from './trpc'
import { tournamentRouter } from './routers/tournament'
import { participantRouter } from './routers/participant'
import { roundRouter } from './routers/round'
import { resultsRouter } from './routers/results'
import { authRouter } from './routers/auth'
import { createCallerFactory } from "~/server/api/trpc";

export const appRouter = router({
  auth: authRouter,
  tournament: tournamentRouter,
  participant: participantRouter,
  round: roundRouter,
  results: resultsRouter,
})

export type AppRouter = typeof appRouter
export const createCaller = createCallerFactory(appRouter);