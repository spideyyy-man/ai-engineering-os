import { create } from "zustand";

interface SidebarState {
    isOpen: boolean;
    isCollapsed: boolean;
    toggle: () => void;
    setOpen: (open: boolean) => void;
    toggleCollapse: () => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
    isOpen: false, // mobile drawer
    isCollapsed: false, // desktop collapse
    toggle: () => set((s) => ({ isOpen: !s.isOpen })),
    setOpen: (open) => set({ isOpen: open }),
    toggleCollapse: () => set((s) => ({ isCollapsed: !s.isCollapsed })),
}));

interface CommandPaletteState {
    isOpen: boolean;
    toggle: () => void;
    setOpen: (open: boolean) => void;
}

export const useCommandPaletteStore = create<CommandPaletteState>((set) => ({
    isOpen: false,
    toggle: () => set((s) => ({ isOpen: !s.isOpen })),
    setOpen: (open) => set({ isOpen: open }),
}));
