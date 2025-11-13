import { PrismaClient } from "@prisma/client";
import { env } from "~/env";

// Создает и настраивает экземпляр PrismaClient
const createPrismaClient = () =>
  new PrismaClient({
    log:
      env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

// Глобальная переменная для хранения экземпляра PrismaClient
// Используется для предотвращения создания множественных подключений к БД
const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
};

// Экспортируемый экземпляр PrismaClient
export const db = globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== "production") globalForPrisma.prisma = db;
