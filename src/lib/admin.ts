// Re-exporta as funções do painel a partir da camada de dados.
// Mantido separado para o painel não acoplar a página ao core da API.
import { hasCloud } from "./supabase";
export { adminFetchAll, adminSave, adminDelete, adminSetStatus } from "./api";
export type { AdminProduct, DealStatus } from "./api";

/** true quando o Supabase está configurado */
export function hasCloudCheck(): boolean {
  return hasCloud();
}
