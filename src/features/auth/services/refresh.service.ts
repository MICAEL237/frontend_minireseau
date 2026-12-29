import { refreshAccessToken } from "../../../../services/api";
import { useUserStore } from "@/stores/user.store";

/**
 * Rafraîchit la session courante (POST /auth/refresh) puis met à jour
 * le profil utilisateur dans le store. Retourne true si la session est valide.
 */
export async function refreshSession(): Promise<boolean> {
  const refreshed = await refreshAccessToken();
  if (!refreshed) return false;

  const store = useUserStore.getState();
  if (!store.user) {
    await store.loadUser();
  }

  return true;
}

export { refreshAccessToken };
