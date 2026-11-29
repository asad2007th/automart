
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from "react";

type FavoritesContextType = {
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
};

const FavoritesContext = createContext<FavoritesContextType | null>(null);

interface FavoritesProviderProps {
  children: ReactNode;
}

export function FavoritesProvider({ children }: FavoritesProviderProps) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let restored: string[] = [];
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("automart-favorites") ?? "[]");
      if (Array.isArray(saved)) {
        restored = saved.filter((id): id is string => typeof id === "string");
      }
    } catch {
      // Start with an empty list when storage is blocked or unreadable.
    }

    // Restore browser-only data after hydration and ignore invalid saved values.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Local storage is available after mounting.
    setFavorites(restored);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem("automart-favorites", JSON.stringify(favorites));
      } catch {
        // Keep favourites usable in memory when storage is blocked.
      }
    }
  }, [favorites, loaded]);

  function toggleFavorite(id: string) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function isFavorite(id: string) {
    return favorites.includes(id);
  }

  return (
    <FavoritesContext.Provider
      value={{ favorites, toggleFavorite, isFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error("useFavorites must be used inside FavoritesProvider");
  }

  return context;
}
