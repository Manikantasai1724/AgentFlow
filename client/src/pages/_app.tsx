import "@/styles/globals.css";
import { useEffect } from "react";
import type { AppProps } from "next/app";
import useAuthStore from "@/store/authStore";
import useThemeStore from "@/store/themeStore";

export default function App({ Component, pageProps }: AppProps) {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const initTheme = useThemeStore((state) => state.initTheme);

  useEffect(() => {
    checkAuth();
    initTheme();
  }, [checkAuth, initTheme]);

  return <Component {...pageProps} />;
}
