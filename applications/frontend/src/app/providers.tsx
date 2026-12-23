"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { SplashScreen } from "@/components/layout/splash-screen";

export function Providers({ children }: { children: React.ReactNode }) {
  // useState agar QueryClient tidak dibuat ulang setiap render,
  // tapi tetap aman untuk SSR (tidak di-share antar request).
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: (count, error) => count < 1 && !(error as { status?: number }).status,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="data-theme" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
        <LazyMotion features={domAnimation} strict>
          <MotionConfig reducedMotion="user" transition={{ duration: 0.24, ease: "easeOut" }}>
            {children}
            <SplashScreen />
            <Toaster />
          </MotionConfig>
        </LazyMotion>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
