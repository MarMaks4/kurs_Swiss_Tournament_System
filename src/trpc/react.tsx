'use client'

import { QueryClientProvider,  type QueryClient, } from "@tanstack/react-query";
import { httpBatchStreamLink, loggerLink } from "@trpc/client";
import { createTRPCReact } from "@trpc/react-query";
import { type inferRouterInputs, type inferRouterOutputs } from "@trpc/server";
import { useState } from "react";
import SuperJSON from "superjson";
import { type AppRouter } from "~/server/api/root";
import { createQueryClient } from "./query-client";

// Синглтон для хранения экземпляра QueryClient на клиенте
let clientQueryClientSingleton: QueryClient | undefined = undefined;

// Получает экземпляр QueryClient, используя паттерн синглтона на клиенте
const getQueryClient = () => {
  if (typeof window === "undefined") {
    return createQueryClient();
  }
  if (!clientQueryClientSingleton) {
    clientQueryClientSingleton = createQueryClient();
  }
  return clientQueryClientSingleton;
};

// Создает React-хуки для tRPC с типами из AppRouter
export const api = createTRPCReact<AppRouter>();

// Вспомогательные типы для infer ввода и вывода роутера
export type RouterInputs = inferRouterInputs<AppRouter>; // Типы входных параметров процедур
export type RouterOutputs = inferRouterOutputs<AppRouter>; // Типы возвращаемых значений процедур

// Провайдер для tRPC и React Query
export function TRPCProvider({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  const [trpcClient] = useState(() =>
    api.createClient({
      links: [
        loggerLink({
          enabled: (op) =>
            process.env.NODE_ENV === "development" ||
            (op.direction === "down" && op.result instanceof Error),
        }),
        httpBatchStreamLink({
          transformer: SuperJSON,
          url: getBaseUrl() + "/api/trpc",
          headers: () => {
            const headers = new Headers();
            headers.set("x-trpc-source", "nextjs-react");
            return headers;
          },
        }),
      ],
    })
  );

  return (
    // Обеспечиваем доступ к React Query во всем приложении
    <QueryClientProvider client={queryClient}>
      <api.Provider client={trpcClient} queryClient={queryClient}>
        {children}
      </api.Provider>
    </QueryClientProvider>
  );
}
// Определяет базовый URL в зависимости от окружения
function getBaseUrl() {
  if (typeof window !== "undefined") return window.location.origin;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return `http://localhost:${process.env.PORT ?? 3000}`;
}
