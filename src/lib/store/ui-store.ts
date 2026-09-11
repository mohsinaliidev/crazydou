import { create } from "zustand";

interface UiState {
  isCommandPaletteOpen: boolean;
  isAiDrawerOpen: boolean;
  isMobileNavOpen: boolean;
  aiPrefillPrompt: string | null;

  setCommandPaletteOpen: (open: boolean) => void;
  setAiDrawerOpen: (open: boolean, prefillPrompt?: string) => void;
  setMobileNavOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  isCommandPaletteOpen: false,
  isAiDrawerOpen: false,
  isMobileNavOpen: false,
  aiPrefillPrompt: null,

  setCommandPaletteOpen: (open) => set({ isCommandPaletteOpen: open }),
  setAiDrawerOpen: (open, prefillPrompt) =>
    set({ isAiDrawerOpen: open, aiPrefillPrompt: prefillPrompt ?? null }),
  setMobileNavOpen: (open) => set({ isMobileNavOpen: open }),
}));
