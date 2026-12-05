/**
 * Requisitos del Form 1065 + K-1 («Antes de contratar», `formularios-1065.md`, sección 3).
 * Se usan en el cliente (qué se muestra) y en el servidor (validación).
 */
import { trabajaDesdeEeuu } from "@/lib/alta";
import { requisitos1065 } from "@/lib/site";

/** Desvío a contacto: el genérico de requisitos o el del socio de EE. UU. que trabaja desde allí. */
export type Desvio1065 = "requisitos" | "trabajaEeuu";

export type RespuestasRequisitos1065 = Record<string, string | null | undefined>;

/**
 * - Requisitos 1, 3 a 6: «No» o «No lo sé» → contacto.
 * - 2a (`socioEeuu`): «No» sigue sin ver la 2b; «No lo sé» → contacto.
 * - 2b (`trabajaEeuu`), solo si 2a es «Sí»: «No» sigue; «Sí» o «No lo sé» → contacto con su aviso.
 */
export function desvioRequisitos1065(req: RespuestasRequisitos1065): Desvio1065 | null {
  const falla = (v: string | null | undefined) => v === "no" || v === "no-se";
  if (requisitos1065.some((r) => falla(req[r.clave]))) return "requisitos";
  if (req.socioEeuu === "no-se") return "requisitos";
  if (req.socioEeuu === "si" && trabajaDesdeEeuu(req.trabajaEeuu)) return "trabajaEeuu";
  return null;
}

/** La 2b solo aparece (y solo se valida) si en la 2a se respondió «Sí». */
export function preguntaTrabajaVisible(req: RespuestasRequisitos1065): boolean {
  return req.socioEeuu === "si";
}

/** La pregunta por socio («¿Es ciudadano o residente fiscal en EE. UU.?») solo aparece si la 2a es «Sí». */
export const preguntaSocioEeuuVisible = preguntaTrabajaVisible;
