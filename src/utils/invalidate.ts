import type { QueryClient } from "@tanstack/react-query";

/** Après toute modification de dépense ou de mariage, rafraîchir tout ce qui en dépend. */
export function invalidateBudgetData(queryClient: QueryClient): Promise<unknown> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ["expenses"] }),
    queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
    queryClient.invalidateQueries({ queryKey: ["category-stats"] }),
    queryClient.invalidateQueries({ queryKey: ["wedding"] }),
  ]);
}
