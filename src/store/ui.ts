import { create } from 'zustand';

type Toast = { id: number; title: string; body?: string };

type UIState = {
  cartOpen: boolean;
  searchOpen: boolean;
  menuOpen: boolean;
  loaded: boolean;
  toast: Toast | null;
  openCart: () => void;
  closeCart: () => void;
  setSearch: (v: boolean) => void;
  setMenu: (v: boolean) => void;
  setLoaded: () => void;
  notify: (title: string, body?: string) => void;
  dismissToast: () => void;
};

export const useUI = create<UIState>((set) => ({
  cartOpen: false,
  searchOpen: false,
  menuOpen: false,
  loaded: false,
  toast: null,
  openCart: () => set({ cartOpen: true, searchOpen: false, menuOpen: false }),
  closeCart: () => set({ cartOpen: false }),
  setSearch: (searchOpen) => set({ searchOpen, cartOpen: false, menuOpen: false }),
  setMenu: (menuOpen) => set({ menuOpen }),
  setLoaded: () => set({ loaded: true }),
  notify: (title, body) => set({ toast: { id: Date.now(), title, body } }),
  dismissToast: () => set({ toast: null }),
}));
