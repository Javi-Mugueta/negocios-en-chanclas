/**
 * Errores de las casillas obligatorias (confirmaciones, privacidad, Términos).
 * El error de una casilla desaparece en cuanto se marca; si se desmarca, no vuelve hasta el siguiente
 * intento de envío (que lo vuelve a calcular el servidor o la validación del paso).
 */
export function erroresTrasCasilla(
  errores: Record<string, string>,
  nombre: string,
  marcada: boolean,
): Record<string, string> {
  if (!marcada || !(nombre in errores)) return errores;
  const siguiente = { ...errores };
  delete siguiente[nombre];
  return siguiente;
}
