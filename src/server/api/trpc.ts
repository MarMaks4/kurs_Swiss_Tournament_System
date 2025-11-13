import { initTRPC, TRPCError } from '@trpc/server'
import superjson from 'superjson'
import { auth } from '../auth'
import { db } from '../db'

// Создает контекст для tRPC запросов
export const createTRPCContext = async (opts: { headers: Headers }) => {
  const session = await auth();

  return {
    db,
    session,
    ...opts,
  };
};

// Инициализация tRPC
// Создает базовую tRPC инстанцию с контекстом и трансформером
const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
})

// Экспортируем основные утилиты tRPC
export const router = t.router
export const publicProcedure = t.procedure
export const createCallerFactory = t.createCallerFactory;

// Middleware для проверки аутентификации пользователя
const enforceUserIsAuthed = t.middleware(({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }
  return next({
    ctx: {
      session: { ...ctx.session, user: ctx.session.user },
    },
  })
})

// Защищенная процедура, требующая аутентификации пользователя
export const protectedProcedure = t.procedure.use(enforceUserIsAuthed)