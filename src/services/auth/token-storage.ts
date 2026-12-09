import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "lereve.access-token";

export const tokenStorage = {
  get(): Promise<string | null> {
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },
  async set(token: string): Promise<void> {
    if (!token.trim()) throw new Error("Impossible d'enregistrer un jeton vide.");
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },
  clear(): Promise<void> {
    return SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  },
};
