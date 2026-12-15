import { create } from 'zustand';

interface UiState {
  searchOpen: boolean;
  settingsOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
}

/** État purement visuel : jamais persisté. */
export const useUiStore = create<UiState>((set) => ({
  searchOpen: false,
  settingsOpen: false,
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
}));
