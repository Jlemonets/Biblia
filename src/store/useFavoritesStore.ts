import { create } from 'zustand'

type FavoritesStore = {
  favorites: Set<number>
  toggleFavorite: (bookId: number) => void
  isFavorite: (bookId: number) => boolean
}

export const useFavoritesStore = create<FavoritesStore>((set, get) => ({
  favorites: new Set(),
  toggleFavorite: (bookId: number) => {
    const { favorites } = get()
    if (favorites.has(bookId)) {
      favorites.delete(bookId)
    } else {
      favorites.add(bookId)
    }
    set({ favorites: new Set(favorites) })
  },
  isFavorite: (bookId: number) => {
    return get().favorites.has(bookId)
  },
}))
