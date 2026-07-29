import "@/styles/globals.css";
import { useEffect } from "react";
import useAuthStore from "@/store/authStore";

export default function App({ Component, pageProps }) {
  const checkAuth = useAuthStore((state) => state.checkAuth);

  // Restore user session immediately on application mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return <Component {...pageProps} />;
}
