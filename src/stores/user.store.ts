import { create } from "zustand";

import {
  getCurrentUser,
  type UserProfile,
} from "@/features/users/services/users.service";

interface UserStore {
  user: UserProfile | null;
  isLoading: boolean;
  error: string;
  setUser: (user: UserProfile | null) => void;
  clearUser: () => void;
  loadUser: () => Promise<UserProfile | null>;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  isLoading: false,
  error: "",

  setUser: (user) => set({ user, error: "", isLoading: false }),
  clearUser: () => set({ user: null, error: "", isLoading: false }),

  loadUser: async () => {
    set({ isLoading: true, error: "" });

    try {
      const response = await getCurrentUser();
      const user =
        response.user ??
        response.data ??
        (response as UserProfile);

      set({ user, isLoading: false, error: "" });
      return user;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Impossible de charger votre profil.";
      set({ user: null, isLoading: false, error: message });
      return null;
    }
  },
}));
