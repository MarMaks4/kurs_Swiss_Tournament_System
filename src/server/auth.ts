import { db } from '~/server/db'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import NextAuth from 'next-auth'
import credentials from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'

// Конфигурация NextAuth.js для аутентификации
// Использует Prisma адаптер для хранения данных сессий и пользователей в БД
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  providers: [
    credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      // Функция авторизации пользователя
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }
        // Ищем пользователя в базе данных по email
        const user = await db.user.findUnique({
          where: {
            email: credentials.email as string
          }
        })

        if (!user) {
          return null
        }
        // Сравниваем введенный пароль с хешем из базы данных
        const isPasswordValid = await compare(
          credentials.password as string, 
          user.password
        )

        if (!isPasswordValid) {
          return null
        }
        // Возвращаем объект пользователя без пароля для безопасности
        return {
          id: user.id,
          email: user.email,
          name: user.name,
        }
      }
    })
  ],
  // Настройки сессии
  session: {
    strategy: 'jwt'
  },
  callbacks: {
    session: ({ session, token }) => {
      if (session.user && token.sub) {
        session.user.id = token.sub
      }
      return session;
    },
    jwt: ({ token, user }) => {
      if (user) {
        token.id = user.id
      }
      return token;
    }
  },
  // Настройки страниц аутентификации
  pages: {
    signIn: '/auth/login', // Страница входа
    signOut: '/auth/register'  // Страница регистрации
  }
})

// Вспомогательная функция для получения сессии аутентификации на сервере
export const getServerAuthSession = async () => {
  return await auth()
}