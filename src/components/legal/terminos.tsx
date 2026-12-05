import Link from "next/link";
import { TERMINOS_VERSION } from "@/lib/privacidad";

/**
 * Términos y Condiciones y Política de devoluciones, versión 2 (`terminos-y-condiciones.md`,
 * secciones 1 y 2). Son dos documentos independientes, cada uno con su línea de versión.
 *
 * Fuente única: /legal (#terminos y #devoluciones) y /terminos usan estos dos componentes.
 * No cambiar el texto sin una nueva validación: cada cambio sube `TERMINOS_VERSION`.
 */

const enlace = "font-semibold text-tinta underline underline-offset-4";

function Lista({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc space-y-2 pl-6">{children}</ul>;
}

function Version() {
  return <p className="text-base text-tinta/60">Versión: {TERMINOS_VERSION}</p>;
}

function FormularioContacto({ children = "formulario de contacto" }: { children?: React.ReactNode }) {
  return (
    <Link href="/contacto" className={enlace}>
      {children}
    </Link>
  );
}

export function TerminosYCondiciones() {
  return (
    <section id="terminos" className="scroll-mt-28 space-y-4">
      <h2 className="text-2xl font-bold text-tinta">Términos y Condiciones de Negocios en Chanclas</h2>
      <Version />

      <p>
        <strong>1. Prestador.</strong> Los servicios de Negocios en Chanclas los presta Leaving Vorkuta LLC, sociedad
        de Nuevo México (EE. UU.), con domicilio en 4300 Ridgecrest Dr SE, Suite L #532, Rio Rancho, NM 87124, y EIN
        36-5069633 («nosotros»). Contacto: <FormularioContacto /> de negociosenchanclas.com.
      </p>

      <p>
        <strong>2. Cliente.</strong> Contratas en nombre propio o en el de tu empresa, para tu actividad empresarial o
        profesional.
      </p>

      <p>
        <strong>3. Servicios.</strong> Prestamos los servicios descritos en la web, con el alcance, el precio y las
        condiciones publicados en la página de cada servicio en el momento del pago. Salvo que esa página diga lo
        contrario, no incluyen:
      </p>
      <Lista>
        <li>la apertura de cuentas bancarias;</li>
        <li>las obligaciones estatales anuales de la LLC;</li>
        <li>las obligaciones fiscales del cliente o de sus socios en cualquier país;</li>
        <li>el asesoramiento fiscal o legal.</li>
      </Lista>

      <p>
        <strong>4. Contratación.</strong> El encargo se contrata rellenando el formulario del servicio, aceptando estas
        condiciones y pagando en Whop el plan que corresponde a tu caso. Empezamos a trabajar en cuanto recibimos el
        pago y comprobamos que coincide con el formulario.
      </p>
      <Lista>
        <li>Si el plan pagado no corresponde al formulario, la diferencia se regulariza antes de empezar.</li>
        <li>Si pagas sin haber enviado el formulario, el encargo no empieza hasta que recibimos los datos.</li>
      </Lista>

      <p>
        <strong>5. Precio.</strong> Los precios están en dólares estadounidenses e incluyen, cuando corresponde, la tasa
        pública del estado. No se añaden impuestos. Si una tasa pública cambia entre el pago y la presentación, la
        diferencia se regulariza.
      </p>

      <p>
        <strong>6. Obligaciones del cliente.</strong>
      </p>
      <Lista>
        <li>Darnos datos ciertos, completos y a tiempo, y avisarnos de cualquier cambio.</li>
        <li>Cumplir los requisitos que figuran en la página de cada servicio.</li>
        <li>Responder a lo que te pidamos en un máximo de 30 días.</li>
        <li>No obstaculizar el trámite.</li>
      </Lista>
      <p>
        Si incumples cualquiera de ellas, podemos parar o cancelar el encargo sin devolución y no respondemos de
        ninguna consecuencia: sanciones, rechazos, retrasos, pérdida de plazos ni cualquier otra.
      </p>

      <p>
        <strong>7. Plazos.</strong> Los plazos publicados son orientativos y dependen de organismos públicos. Su retraso
        no es un incumplimiento nuestro. En los formularios anuales, solo nos comprometemos a presentarlos dentro del
        plazo del IRS si recibimos los datos antes de la fecha límite publicada en la web.
      </p>

      <p>
        <strong>8. Terceros.</strong>
      </p>
      <Lista>
        <li>
          La aprobación del nombre de la LLC, la obtención del EIN y las decisiones de bancos y organismos dependen de
          terceros.
        </li>
        <li>
          El Operating Agreement incluido en los planes es un modelo rellenado con tus datos, no un contrato negociado
          a medida.
        </li>
      </Lista>

      <p>
        <strong>9. Responsabilidad.</strong> En la máxima medida permitida por la ley:
      </p>
      <Lista>
        <li>
          nuestra responsabilidad total por un encargo se limita al importe pagado por ese servicio, sin contar las
          tasas públicas;
        </li>
        <li>no respondemos de daños indirectos ni de lucro cesante;</li>
        <li>
          no respondemos del uso que hagas de la LLC, de su mantenimiento una vez entregada ni de tus decisiones
          fiscales o legales.
        </li>
      </Lista>

      <p>
        <strong>10. Comunicaciones y entregas.</strong> Nos comunicamos preferentemente por email. Las entregas se
        hacen por email a la dirección que nos indiques.
      </p>

      <p>
        <strong>11. Datos personales.</strong> Se tratan según la{" "}
        <Link href="/legal#privacidad" className={enlace}>
          Política de privacidad
        </Link>{" "}
        publicada en la web. Responsable del tratamiento: Leaving Vorkuta LLC.
      </p>

      <p>
        <strong>12. Ley y jurisdicción.</strong> Estas condiciones se rigen por las leyes del estado de Nuevo México
        (EE. UU.). Cualquier controversia se somete a los tribunales estatales o federales con sede en Nuevo México.
        Antes de abrir una reclamación ante tu banco o en Whop, escríbenos. Abrir una reclamación de cargo no extingue
        la obligación de pagar lo ya prestado.
      </p>

      <p>
        <strong>13. Cambios.</strong> Podemos actualizar estas condiciones. A cada contratación se le aplica la versión
        vigente el día del pago.
      </p>
    </section>
  );
}

const TABLA_DEVOLUCIONES = [
  {
    servicio: "Apertura de LLC",
    completa: "Antes de empezar el encargo",
    parcial: "Empezado, sin presentar la constitución ante el estado",
    sin: "Constitución presentada",
  },
  {
    servicio: "Formularios 1120/5472 y Form 1065",
    completa: "Antes de empezar a prepararlos",
    parcial: "Preparados y sin presentar ante el IRS",
    sin: "Presentados",
  },
  {
    servicio: "Cierre de LLC",
    completa: "Antes de empezar el encargo",
    parcial: "Empezado, sin presentar la disolución ante el estado",
    sin: "Disolución presentada",
  },
] as const;

export function PoliticaDevoluciones() {
  return (
    <section id="devoluciones" className="scroll-mt-28 space-y-4">
      <h2 className="text-2xl font-bold text-tinta">Política de devoluciones de Negocios en Chanclas</h2>
      <Version />

      <p>
        <strong>1. Regla general.</strong> Las devoluciones se rigen exclusivamente por esta política. Las tasas
        públicas pagadas no se devuelven en ningún caso.
      </p>

      <div className="overflow-x-auto rounded-2xl border border-tinta/10">
        <table className="w-full min-w-[36rem] text-left text-base">
          <thead className="bg-tinta/5 text-tinta">
            <tr>
              <th scope="col" className="p-3 font-semibold">
                Servicio
              </th>
              <th scope="col" className="p-3 font-semibold">
                Devolución completa
              </th>
              <th scope="col" className="p-3 font-semibold">
                Devolución del 30 %
              </th>
              <th scope="col" className="p-3 font-semibold">
                Sin devolución
              </th>
            </tr>
          </thead>
          <tbody>
            {TABLA_DEVOLUCIONES.map((fila) => (
              <tr key={fila.servicio} className="border-t border-tinta/10 align-top">
                <th scope="row" className="p-3 font-semibold text-tinta">
                  {fila.servicio}
                </th>
                <td className="p-3">{fila.completa}</td>
                <td className="p-3">{fila.parcial}</td>
                <td className="p-3">{fila.sin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p>
        <strong>2. Devolución del 30 %.</strong> Solo antes de presentar nada ante un organismo público, y solo si:
      </p>
      <Lista>
        <li>cancelas por decisión propia, o</li>
        <li>el trámite no puede completarse por causas ajenas a ti y a nosotros.</li>
      </Lista>

      <p>
        <strong>3. Devolución completa.</strong>
      </p>
      <Lista>
        <li>Cuando no podemos prestar el servicio por causas imputables a nosotros.</li>
        <li>Por pago duplicado o por el importe pagado de más.</li>
      </Lista>

      <p>
        <strong>4. Sin devolución.</strong>
      </p>
      <Lista>
        <li>Una vez presentado el trámite.</li>
        <li>
          Si incumples tus obligaciones (
          <a href="#terminos" className={enlace}>
            Términos y Condiciones, apartado 6
          </a>
          ).
        </li>
        <li>Por retrasos de organismos públicos.</li>
      </Lista>

      <p>
        <strong>5. Cómo solicitarla.</strong> Por el <FormularioContacto /> de la web, indicando el email usado en Whop
        y el servicio contratado. Las devoluciones se ordenan en Whop, al mismo medio de pago.
      </p>
    </section>
  );
}
