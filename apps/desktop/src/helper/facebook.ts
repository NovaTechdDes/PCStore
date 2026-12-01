import { Producto } from "../interface";
import { getProductImageUrl, getProductoMainImage } from "./imageUrl";

const MAX_TITULO = 100;

const PIE_DESCRIPCION = [
    "📍 Retiro en el local: 9 de Julio 3380",
    "📲 Consultas por WhatsApp: 3456445977 / 3456476142",
    "💳 Efectivo y transferencia"
].join('\n');

export const armarTituloFB = (p: Producto): string => {
    const descripcion = p.Descripcion.trim();
    const marca = p.MarcaNombre?.trim();


    const yaLaIncluye = marca && descripcion.toLowerCase().includes(marca.toLowerCase());
    const titulo = marca && !yaLaIncluye ? `${descripcion} ${marca}` : descripcion;

    return titulo.length > MAX_TITULO
        ? titulo.slice(0, MAX_TITULO - 1).trimEnd() + '…' : titulo
}


export const formatearPrecioFB = (precio: number) => {
    const entero = Math.round(precio ?? 0);
    return {
        paraPegar: String(entero),
        paraMostrar: `$ ${entero.toLocaleString('es-AR')}`
    };
};

export const armarDescripcionFB = (p: Producto): string => {
    const lineas: string[] = [p.Descripcion.trim()];

    if(p.MarcaNombre) lineas.push(`Marca: ${p.MarcaNombre}`);
    if (p.CategoriaNombre) lineas.push(`Categoría: ${p.CategoriaNombre}`);

    const caracteristicas = (p.caracteristicas ?? []).filter(
        (c) => c.Clave?.trim() && c.Valor?.trim()
    );

    if (caracteristicas.length > 0){
        lineas.push('', 'Características:');
        caracteristicas.forEach((c) => lineas.push(`• ${c.Clave.trim()}: ${c.Valor.trim()}`))
    }

    lineas.push('', PIE_DESCRIPCION);
    return lineas.join('\n')
};

export const obtenerFotosFB = (p: Producto): string[] => {
    const rutas = p.imagenes?.length 
        ? [...p.imagenes]
            .sort((a, b) => Number(b.EsPrincipal) - Number(a.EsPrincipal))
            .map((img) => img.RutaArchivo)
        : [getProductoMainImage(p)]
    
    return rutas.map((ruta) =>  getProductImageUrl(ruta)).filter((url): url is string => url !== null)
}