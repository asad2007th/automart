"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { changeFavourite } from "@/app/favourite-actions";

type FavoritesContextType = {
  favorites: string[];
  toggleFavorite: (id: string) => Promise<void>;
  isFavorite: (id: string) => boolean;
  ready: boolean;
};

const FavoritesContext = createContext<FavoritesContextType | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loadedFor, setLoadedFor] = useState("");
  const [error, setError] = useState("");
  const waiting = useRef(new Set<string>());
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/favourites", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (response.status === 401) return [];
        if (!response.ok) throw new Error();
        const result: { data: { carId: string }[] } = await response.json();
        return result.data.map(({ carId }) => carId);
      })
      .then((ids) => {
        if (!controller.signal.aborted) {
          setFavorites(ids);
          setError("");
          setLoadedFor(pathname);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Unable to load your favourites. Refresh to try again.");
      });
    return () => controller.abort();
  }, [pathname]);

  async function toggleFavorite(id: string) {
    if (loadedFor !== pathname || waiting.current.has(id)) return;
    waiting.current.add(id);
    setError("");
    try {
      const result = await changeFavourite(id, !favorites.includes(id));
      if (result.signIn) {
        router.push(`/login?callbackUrl=${encodeURIComponent(pathname === "/" ? "/cars" : pathname)}`);
      } else if (result.error) {
        setError(result.error);
      } else {
        setFavorites((current) => result.saved ? [...new Set([...current, id])] : current.filter((item) => item !== id));
      }
    } catch {
      setError("Unable to update your favourites.");
    } finally {
      waiting.current.delete(id);
    }
  }

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite: (id) => favorites.includes(id), ready: loadedFor === pathname }}>
      {error && <p role="alert" className="fixed bottom-4 right-4 z-50 rounded-lg bg-red-700 p-3 text-white">{error}</p>}
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites requires FavoritesProvider");
  return context;
}
