//IVA
type TipoIva =
  | "general"
  | "reducido"
  | "superreducidoA"
  | "superreducidoB"
  | "superreducidoC"
  | "sinIva";

// Producto
interface Producto {
  nombre: string;
  precio: number;
  tipoIva: TipoIva;
}

// Línea del ticket
interface LineaTicket {
  producto: Producto;
  cantidad: number;
}

// Resultado por línea
interface ResultadoLineaTicket {
  nombre: string;
  cantidad: number;
  precioSinIva: number;
  tipoIva: TipoIva;
  precioConIva: number;
}

// Totales
interface ResultadoTotalTicket {
  totalSinIva: number;
  totalConIva: number;
  totalIva: number;
}

// Desglose por tipo de IVA
interface TotalPorTipoIva {
  tipoIva: TipoIva;
  cuantia: number;
}

// Ticket final
interface TicketFinal {
  lineas: ResultadoLineaTicket[];
  total: ResultadoTotalTicket;
  desgloseIva: TotalPorTipoIva[];
}

// Tabla de porcentajes de IVA
const IVA_MAP: Record<TipoIva, number> = {
  general: 21,
  reducido: 10,
  superreducidoA: 5,
  superreducidoB: 4,
  superreducidoC: 0,
  sinIva: 0,
};

// Función auxiliar para calcular precio con IVA
const calculaPrecioConIva = (precio: number, tipoIva: TipoIva) => {
  const iva = IVA_MAP[tipoIva];
  return parseFloat((precio * (1 + iva / 100)).toFixed(2));
};

// Función principal
export const calculaTicket = (lineasTicket: LineaTicket[]): TicketFinal => {
  const lineas: ResultadoLineaTicket[] = [];
  const totalesPorIva: Record<TipoIva, number> = {
    general: 0,
    reducido: 0,
    superreducidoA: 0,
    superreducidoB: 0,
    superreducidoC: 0,
    sinIva: 0,
  };

  let totalSinIva = 0;
  let totalConIva = 0;

  for (const linea of lineasTicket) {
    const { producto, cantidad } = linea;
    const precioSinIva = parseFloat((producto.precio * cantidad).toFixed(2));
    const precioConIva = calculaPrecioConIva(precioSinIva, producto.tipoIva);

    lineas.push({
      nombre: producto.nombre,
      cantidad,
      precioSinIva,
      tipoIva: producto.tipoIva,
      precioConIva,
    });

    totalSinIva += precioSinIva;
    totalConIva += precioConIva;
    totalesPorIva[producto.tipoIva] += parseFloat((precioConIva - precioSinIva).toFixed(2));
  }

  const totalIva = parseFloat((totalConIva - totalSinIva).toFixed(2));

  const desgloseIva: TotalPorTipoIva[] = Object.entries(totalesPorIva)
    .map(([tipoIva, cuantia]) => ({ tipoIva: tipoIva as TipoIva, cuantia }))
    .filter(item => item.cuantia > 0);

  return {
    lineas,
    total: {
      totalSinIva: parseFloat(totalSinIva.toFixed(2)),
      totalConIva: parseFloat(totalConIva.toFixed(2)),
      totalIva,
    },
    desgloseIva,
  };
};

// ==========================
// Ejemplo de uso
// ==========================
const productos: LineaTicket[] = [
  { producto: { nombre: "Legumbres", precio: 2, tipoIva: "general" }, cantidad: 2 },
  { producto: { nombre: "Perfume", precio: 20, tipoIva: "general" }, cantidad: 3 },
  { producto: { nombre: "Leche", precio: 1, tipoIva: "superreducidoC" }, cantidad: 6 },
  { producto: { nombre: "Lasaña", precio: 5, tipoIva: "superreducidoA" }, cantidad: 1 },
];

const ticket = calculaTicket(productos);
console.log(JSON.stringify(ticket, null, 2));
