import { z } from 'zod'
import { router, publicProcedure } from '../trpc'
import { db } from '~/server/db'
import { hash } from 'bcryptjs'

export const authRouter = router({
  // Процедура регистрации нового пользователя
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string().min(1),
      })
    )
    // Мутация - операция изменения данных (создание пользователя)
    .mutation(async ({ input }) => {
      const { email, password, name } = input

      // Проверяем, существует ли пользователь
      const existingUser = await db.user.findUnique({
        where: { email }
      })

      if (existingUser) {
        throw new Error('Пользователь с таким email уже существует')
      }

      // Хешируем пароль для безопасного хранения в базе данных (12 стоимость)
      const hashedPassword = await hash(password, 12)

      // Создаем пользователя
      const user = await db.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
        },
      })

      return { 
        success: true, 
        user: { 
          id: user.id, 
          email: user.email, 
          name: user.name 
        } 
      }
    }),
})