import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { PoliticaDevoluciones, TerminosYCondiciones } from "@/components/legal/terminos";
import {
  desvioSocios,
  erroresSocios,
  formatoNumeroFiscal,
  socioParaEnviar,
  socioVacio,
  ssnItinValido,
  validarAltaSocios,
  type BorradorSocio,
} from "@/lib/alta";
import { DESVIOS } from "@/lib/asistente";
import { erroresTrasCasilla } from "@/lib/casillas";
import { CONSENTIMIENTO_VERSION, TERMINOS_VERSION } from "@/lib/privacidad";
import { desvioRequisitos1065, preguntaTrabajaVisible } from "@/lib/requisitos-1065";
import {
  CHECKS_1065,
  DESVIO_1065_REQUISITOS,
  DESVIO_1065_TRABAJA_EEUU,
  ERRORES_SOCIO_EEUU_1065,
  validarEmpezar,
  validarFormularios1065,
} from "@/lib/validacion";
import { FORMULARIO_1065_OK } from "./formulario-1065";

const REQ_OK = FORMULARIO_1065_OK.requisitos;
const [A, B, C] = FORMULARIO_1065_OK.socios;
/** 2a «Sí», 2b «No» y el socio 2 marcado como de EE. UU. con su SSN. */
const CON_SOCIO_EEUU = {
  ...FORMULARIO_1065_OK,
  requisitos: { ...REQ_OK, socioEeuu: "si", trabajaEeuu: "no" },
  socios: [
    { ...A, eeuu: "no" },
    { ...B, eeuu: "si", ssnItin: "123456789", tieneItin: "", itin: "" },
    { ...C, eeuu: "no" },
  ],
};

describe("casillas finales: el error desaparece al marcar", () => {
  test("marcar quita solo el error de esa casilla", () => {
    const errores = { datosCorrectos: "Debes confirmar…", aceptaTerminos: "Tienes que aceptar…" };
    expect(erroresTrasCasilla(errores, "datosCorrectos", true)).toEqual({ aceptaTerminos: "Tienes que aceptar…" });
    expect(errores).toHaveProperty("datosCorrectos");
  });

  test("desmarcar no inventa errores y sin error devuelve el mismo objeto", () => {
    const errores = { aceptaTerminos: "Tienes que aceptar…" };
    expect(erroresTrasCasilla(errores, "aceptaTerminos", false)).toBe(errores);
    expect(erroresTrasCasilla(errores, "consentimiento", true)).toBe(errores);
  });

  test("al volver a enviar sin la casilla, el servidor la vuelve a pedir", () => {
    const r = validarFormularios1065({ ...FORMULARIO_1065_OK, datosCorrectos: false });
    expect(r).toMatchObject({ errores: { datosCorrectos: CHECKS_1065.datosCorrectos } });
  });
});

describe("Form 1065: requisito 2 (2a y 2b)", () => {
  test("lógica de desvío en el cliente", () => {
    expect(desvioRequisitos1065({ ...REQ_OK, socioEeuu: "no" })).toBeNull();
    expect(desvioRequisitos1065({ ...REQ_OK, socioEeuu: "no", trabajaEeuu: "si" })).toBeNull();
    expect(desvioRequisitos1065({ ...REQ_OK, socioEeuu: "no-se" })).toBe("requisitos");
    expect(desvioRequisitos1065({ ...REQ_OK, socioEeuu: "si", trabajaEeuu: "" })).toBeNull();
    expect(desvioRequisitos1065({ ...REQ_OK, socioEeuu: "si", trabajaEeuu: "no" })).toBeNull();
    expect(desvioRequisitos1065({ ...REQ_OK, socioEeuu: "si", trabajaEeuu: "si" })).toBe("trabajaEeuu");
    expect(desvioRequisitos1065({ ...REQ_OK, socioEeuu: "si", trabajaEeuu: "no-se" })).toBe("trabajaEeuu");
    expect(desvioRequisitos1065({ ...REQ_OK, alDia: "no" })).toBe("requisitos");
    expect(preguntaTrabajaVisible({ socioEeuu: "no" })).toBe(false);
    expect(preguntaTrabajaVisible({ socioEeuu: "si" })).toBe(true);
  });

  test("2a «No» sigue sin 2b y sin pregunta por socio", () => {
    const r = validarFormularios1065(FORMULARIO_1065_OK);
    if ("errores" in r) throw new Error(JSON.stringify(r.errores));
    expect(r.datos.datos).toMatchObject({ socioEeuu: "No", trabajaEeuu: null });
    expect((r.datos.datos.socios as Record<string, unknown>[]).every((s) => s.personaEeuu === false)).toBe(true);
  });

  test("2a «No lo sé» y 2b «Sí» o «No lo sé» van a contacto", () => {
    expect(validarFormularios1065({ ...FORMULARIO_1065_OK, requisitos: { ...REQ_OK, socioEeuu: "no-se" } })).toMatchObject({
      errores: { "requisitos.socioEeuu": DESVIO_1065_REQUISITOS },
    });
    for (const trabajaEeuu of ["si", "no-se"]) {
      expect(
        validarFormularios1065({ ...CON_SOCIO_EEUU, requisitos: { ...CON_SOCIO_EEUU.requisitos, trabajaEeuu } }),
      ).toMatchObject({ errores: { "requisitos.trabajaEeuu": DESVIO_1065_TRABAJA_EEUU } });
    }
    expect(
      validarFormularios1065({ ...CON_SOCIO_EEUU, requisitos: { ...CON_SOCIO_EEUU.requisitos, trabajaEeuu: undefined } }),
    ).toMatchObject({ errores: { "requisitos.trabajaEeuu": "Responde a este requisito." } });
    expect(DESVIO_1065_TRABAJA_EEUU).toBe(
      "Si un socio trabaja para la LLC desde EE. UU., la LLC tiene actividad allí y cambian las obligaciones de los demás socios. Escríbenos y lo vemos.",
    );
  });

  test("socio de EE. UU. que no trabaja desde allí: se admite con SSN o ITIN obligatorio", () => {
    const r = validarFormularios1065(CON_SOCIO_EEUU);
    if ("errores" in r) throw new Error(JSON.stringify(r.errores));
    expect(r.datos.datos).toMatchObject({ socioEeuu: "Sí", trabajaEeuu: "No", idServicio: "NEC-603" });
    const socios = r.datos.datos.socios as Record<string, unknown>[];
    expect(socios[1]).toMatchObject({ personaEeuu: true, ssnItin: "123-45-6789", itin: null });
    expect(socios[0]).toMatchObject({ personaEeuu: false, ssnItin: null, itin: null });
  });

  test("SSN o ITIN del socio de EE. UU.: obligatorio y válido, sin repetir el valor en el error", () => {
    const sinNumero = { ...CON_SOCIO_EEUU, socios: [CON_SOCIO_EEUU.socios[0], { ...CON_SOCIO_EEUU.socios[1], ssnItin: "" }, CON_SOCIO_EEUU.socios[2]] };
    expect(validarFormularios1065(sinNumero)).toMatchObject({ errores: { "socios.1.ssnItin": ERRORES_SOCIO_EEUU_1065.ssnItin } });
    const malo = { ...CON_SOCIO_EEUU, socios: [CON_SOCIO_EEUU.socios[0], { ...CON_SOCIO_EEUU.socios[1], ssnItin: "000-12-3456" }, CON_SOCIO_EEUU.socios[2]] };
    const r = validarFormularios1065(malo);
    expect(r).toMatchObject({ errores: { "socios.1.ssnItin": ERRORES_SOCIO_EEUU_1065.ssnItin } });
    expect(JSON.stringify(r)).not.toContain("000-12-3456");
  });

  test("con 2a «Sí», cada socio responde y al menos uno es de EE. UU.", () => {
    const sinRespuesta = { ...CON_SOCIO_EEUU, socios: [{ ...A }, CON_SOCIO_EEUU.socios[1], CON_SOCIO_EEUU.socios[2]] };
    expect(validarFormularios1065(sinRespuesta)).toMatchObject({ errores: { "socios.0.eeuu": ERRORES_SOCIO_EEUU_1065.eeuu } });
    const ninguno = { ...CON_SOCIO_EEUU, socios: CON_SOCIO_EEUU.socios.map((s) => ({ ...s, eeuu: "no" })) };
    expect(validarFormularios1065(ninguno)).toMatchObject({ errores: { socios: ERRORES_SOCIO_EEUU_1065.ninguno } });
  });

  test("con 2a «No», lo que llegue de EE. UU. por socio se ignora", () => {
    const r = validarFormularios1065({ ...FORMULARIO_1065_OK, socios: [{ ...A, eeuu: "si", ssnItin: "123-45-6789" }, B, C] });
    if ("errores" in r) throw new Error(JSON.stringify(r.errores));
    expect((r.datos.datos.socios as Record<string, unknown>[])[0]).toMatchObject({ personaEeuu: false, ssnItin: null });
  });

  test("ya no se pide ni se guarda la casilla «ningún socio de EE. UU.»", () => {
    expect(Object.keys(CHECKS_1065)).toEqual(["datosCorrectos", "sociosAceptan"]);
    const r = validarFormularios1065({ ...FORMULARIO_1065_OK, ningunoEeuuConfirma: false });
    if ("errores" in r) throw new Error(JSON.stringify(r.errores));
    expect(r.datos.datos).not.toHaveProperty("ningunoEeuuConfirma");
    for (const clave of ["datosCorrectos", "sociosAceptan", "consentimiento", "aceptaTerminos"]) {
      expect("errores" in validarFormularios1065({ ...FORMULARIO_1065_OK, [clave]: false })).toBe(true);
    }
  });
});

describe("Alta de varios socios: socio de EE. UU.", () => {
  const socio = (extra: Partial<BorradorSocio>): BorradorSocio => ({
    ...socioVacio(),
    nombre: "Ana Pérez",
    email: "ana@example.com",
    paisResidencia: "España",
    nacionalidad: "española",
    porcentaje: "50",
    tipo: "persona",
    residenteEeuu: "no",
    ...extra,
  });
  const otro = socio({ nombre: "Luis Gómez", email: "luis@example.com" });

  test("solo desvían la empresa y el socio de EE. UU. que trabajará desde allí", () => {
    expect(desvioSocios([socio({ residenteEeuu: "si", trabajaEeuu: "no" }), otro])).toBeNull();
    expect(desvioSocios([socio({ residenteEeuu: "si", trabajaEeuu: "si" }), otro])).toBe("socioTrabajaEeuu");
    expect(desvioSocios([socio({ residenteEeuu: "si", trabajaEeuu: "no-se" }), otro])).toBe("socioTrabajaEeuu");
    expect(desvioSocios([socio({ residenteEeuu: "no", trabajaEeuu: "si" }), otro])).toBeNull();
    expect(desvioSocios([socio({ tipo: "empresa" }), otro])).toBe("socioEmpresa");
    expect(DESVIOS.socioTrabajaEeuu.texto).toBe(
      "Si un socio va a trabajar para la LLC desde EE. UU., la LLC tendrá actividad allí y cambian las obligaciones de los demás socios. Escríbenos y lo vemos.",
    );
  });

  test("el socio de EE. UU. necesita SSN o ITIN y responder si trabajará desde allí", () => {
    const e = erroresSocios([socio({ residenteEeuu: "si", ssnItin: "", trabajaEeuu: null }), otro]);
    expect(e).toHaveProperty("socios.0.ssnItin");
    expect(e).toHaveProperty("socios.0.trabajaEeuu");
    expect(erroresSocios([socio({ residenteEeuu: "si", ssnItin: "912-70-1234", trabajaEeuu: "no" }), otro])).toEqual({});
    expect(erroresSocios([socio({ residenteEeuu: "no", ssnItin: "", trabajaEeuu: null }), otro])).toEqual({});
  });

  test("socioParaEnviar no manda el SSN de quien no es de EE. UU.", () => {
    expect(socioParaEnviar(socio({ residenteEeuu: "no", ssnItin: "123-45-6789", trabajaEeuu: "si" }))).toMatchObject({
      ssnItin: "",
      trabajaEeuu: null,
    });
    expect(socioParaEnviar(socio({ residenteEeuu: "si", ssnItin: "123-45-6789", trabajaEeuu: "no" }))).toMatchObject({
      ssnItin: "123-45-6789",
    });
  });

  test("se guarda en el lead: socio de EE. UU., SSN/ITIN y que no trabajará desde allí", () => {
    const alta = {
      numSocios: 2,
      socios: [socio({ residenteEeuu: "si", ssnItin: "912701234", trabajaEeuu: "no" }), otro],
      interlocutor: 1,
      opcionesNombre: ["Dos Chanclas LLC", "Two Flip Flops LLC", "Chanclas Duo LLC"],
      gestion: "todos",
      reparto: "porcentaje",
      pactoSalida: "no",
      direccion: "Calle Mayor 1, 28013 Madrid, España",
      actividad: "Agencia de desarrollo web con clientes en Europa y América.",
      facturacion: "menos-25k",
      aceptaTerminos: true,
      confirmaSocios: true,
    };
    expect(validarAltaSocios(alta)).toMatchObject({
      alta: { socios: [{ residenteEeuu: true, ssnItin: "912-70-1234", trabajaEeuu: false }, { residenteEeuu: false, ssnItin: null, trabajaEeuu: null }] },
    });
    const r = validarEmpezar({ punto: "crear", tipo: "llc-2", estado: "Wyoming", alta, consentimiento: true });
    expect(r).toMatchObject({ datos: { datos: { caso: "varios", alta: { terminosVersion: "2026-12-05" } } } });
    const trabaja = { ...alta, socios: [socio({ residenteEeuu: "si", ssnItin: "912701234", trabajaEeuu: "si" }), otro] };
    expect(validarAltaSocios(trabaja)).toMatchObject({ errores: { socios: expect.any(String) } });
  });

  test("SSN o ITIN: 9 cifras con formato XXX-XX-XXXX", () => {
    expect(formatoNumeroFiscal("123456789")).toBe("123-45-6789");
    expect(ssnItinValido("123-45-6789")).toBe(true);
    expect(ssnItinValido("912 70 1234")).toBe(true);
    expect(ssnItinValido("12345678")).toBe(false);
    expect(ssnItinValido("1234567890")).toBe(false);
    expect(ssnItinValido("000-12-3456")).toBe(false);
    expect(ssnItinValido("123-45-678a")).toBe(false);
  });
});

describe("Términos y Política de devoluciones v2", () => {
  test("la versión de los Términos sube a 2026-12-05 y la de privacidad no cambia", () => {
    expect(TERMINOS_VERSION).toBe("2026-12-05");
    expect(CONSENTIMIENTO_VERSION).toBe("2026-11-27");
    const r = validarFormularios1065(FORMULARIO_1065_OK);
    expect(r).toMatchObject({ datos: { datos: { aceptaTerminos: true, terminosVersion: "2026-12-05" } } });
  });

  test("dos documentos con su ancla y su línea de versión, sin las notas internas ni la versión anterior", () => {
    const terminos = renderToStaticMarkup(createElement(TerminosYCondiciones));
    const devoluciones = renderToStaticMarkup(createElement(PoliticaDevoluciones));
    expect(terminos).toContain('id="terminos"');
    expect(terminos).toContain("Términos y Condiciones de Negocios en Chanclas");
    expect(terminos).toContain("Versión: 2026-12-05");
    expect(terminos).toContain("Leaving Vorkuta LLC");
    expect(terminos).toContain("13. Cambios.");
    expect(devoluciones).toContain('id="devoluciones"');
    expect(devoluciones).toContain("Política de devoluciones de Negocios en Chanclas");
    expect(devoluciones).toContain("Versión: 2026-12-05");
    const todo = terminos + devoluciones;
    for (const fuera of ["{{FECHA_VERSION}}", "Lo importante, en corto", "no como consumidor", "desistimiento", "Para Whop", "Criterio de esta versión"]) {
      expect(todo).not.toContain(fuera);
    }
  });
});
