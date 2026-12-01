import { useEffect, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import FacebookIcon from '@mui/icons-material/Facebook';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { openUrl } from '@tauri-apps/plugin-opener';
import { Producto } from '../../interface';
import { useProducto } from '../../hooks';
import { getPublicadosFB, setPublicadosFB } from '../../services';
import { mensaje } from '../../helper/mensaje';
import { armarDescripcionFB, armarTituloFB, formatearPrecioFB, obtenerFotosFB } from '../../helper/facebook';

interface Props {
  productos: Producto[];
  onClose: () => void;
}

const URL_PUBLICAR_FB = 'https://www.facebook.com/marketplace/create/item';

export const AsistenteFacebook = ({ productos, onClose }: Props) => {
  const [indice, setIndice] = useState(0);
  const [publicados, setPublicados] = useState<Set<number>>(new Set());

  // Al abrir, cargamos los ya publicados y arrancamos en el primero que falta
  useEffect(() => {
    getPublicadosFB().then((ids) => {
      const guardados = new Set(ids);
      setPublicados(guardados);
      const primeroSinPublicar = productos.findIndex((p) => !guardados.has(p.Id));
      if (primeroSinPublicar > 0) setIndice(primeroSinPublicar);
    });
  }, []);

  const base = productos[indice];
  const { data: detalle, isLoading } = useProducto(base?.Id);

  // Mientras carga el detalle mostramos lo que ya tenemos del listado
  const producto = detalle ?? base;

  if (!producto) return null;

  const titulo = armarTituloFB(producto);
  const precio = formatearPrecioFB(producto.Precio);
  const descripcion = armarDescripcionFB(producto);
  const fotos = obtenerFotosFB(producto);
  const estaPublicado = publicados.has(producto.Id);

  const copiar = async (texto: string, que: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      mensaje(`${que} copiado`, 'success');
    } catch {
      mensaje('No se pudo copiar al portapapeles', 'error');
    }
  };

  const abrir = async (url: string) => {
    try {
      await openUrl(url);
    } catch {
      mensaje('No se pudo abrir el navegador', 'error');
    }
  };

  const togglePublicado = () => {
    const nuevo = new Set(publicados);
    if (nuevo.has(producto.Id)) nuevo.delete(producto.Id);
    else nuevo.add(producto.Id);

    setPublicados(nuevo);
    setPublicadosFB([...nuevo]);
  };

  const labelClass = 'absolute -top-2.5 left-3 bg-white dark:bg-[#18181b] px-2 text-xs font-bold text-blue-600 dark:text-blue-400';
  const boxClass = 'border border-slate-200 dark:border-zinc-800 rounded-xl p-4 relative pt-5';
  const copyBtnClass =
    'shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg transition-all cursor-pointer';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div
        className="w-full max-w-2xl max-h-[95vh] bg-white dark:bg-[#18181b] rounded-2xl border border-slate-200/60 dark:border-zinc-800/60 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/50 dark:border-zinc-800/50 bg-slate-50/50 dark:bg-zinc-900/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <FacebookIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 dark:text-zinc-100">Publicar en Facebook</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Producto {indice + 1} de {productos.length} · {productos.filter((p) => publicados.has(p.Id)).length} publicados
                {isLoading && ' · cargando detalle…'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Título */}
          <div className={boxClass}>
            <span className={labelClass}>Título</span>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-800 dark:text-zinc-100">{titulo}</p>
              <button type="button" onClick={() => copiar(titulo, 'Título')} className={copyBtnClass}>
                <ContentCopyIcon sx={{ fontSize: 14 }} /> Copiar
              </button>
            </div>
          </div>

          {/* Precio */}
          <div className={boxClass}>
            <span className={labelClass}>Precio</span>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-slate-800 dark:text-zinc-100 font-mono">{precio.paraMostrar}</p>
              <button type="button" onClick={() => copiar(precio.paraPegar, 'Precio')} className={copyBtnClass}>
                <ContentCopyIcon sx={{ fontSize: 14 }} /> Copiar
              </button>
            </div>
          </div>

          {/* Descripción */}
          <div className={boxClass}>
            <span className={labelClass}>Descripción</span>
            <div className="flex items-start justify-between gap-3">
              <pre className="text-xs text-slate-700 dark:text-zinc-300 whitespace-pre-wrap font-sans flex-1">{descripcion}</pre>
              <button type="button" onClick={() => copiar(descripcion, 'Descripción')} className={copyBtnClass}>
                <ContentCopyIcon sx={{ fontSize: 14 }} /> Copiar
              </button>
            </div>
          </div>

          {/* Fotos */}
          <div className={boxClass}>
            <span className={labelClass}>Fotos ({fotos.length})</span>
            {fotos.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-zinc-400">Este producto no tiene fotos cargadas.</p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {fotos.map((url, i) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => abrir(url)}
                    title="Abrir en el navegador para descargarla"
                    className="group relative aspect-square rounded-lg overflow-hidden border border-slate-200 dark:border-zinc-800 cursor-pointer"
                  >
                    <img src={url} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                    {i === 0 && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 text-[10px] font-bold text-white bg-blue-500 rounded">Portada</span>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <OpenInNewIcon sx={{ fontSize: 20 }} />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Publicado */}
          <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-slate-700 dark:text-zinc-200">
            <input
              type="checkbox"
              checked={estaPublicado}
              onChange={togglePublicado}
              className="w-4 h-4 accent-blue-500 cursor-pointer"
            />
            Ya lo publiqué
          </label>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-3 border-t border-slate-200/50 dark:border-zinc-800/50 bg-slate-50/50 dark:bg-zinc-900/30">
          <button
            type="button"
            onClick={() => abrir(URL_PUBLICAR_FB)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-all cursor-pointer"
          >
            <FacebookIcon sx={{ fontSize: 18 }} />
            Abrir Facebook
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIndice((i) => i - 1)}
              disabled={indice === 0}
              className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeftIcon sx={{ fontSize: 18 }} />
              Anterior
            </button>
            <button
              type="button"
              onClick={() => setIndice((i) => i + 1)}
              disabled={indice === productos.length - 1}
              className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Siguiente
              <ChevronRightIcon sx={{ fontSize: 18 }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
