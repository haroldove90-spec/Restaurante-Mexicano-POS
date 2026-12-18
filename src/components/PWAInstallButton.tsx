import React, { useState } from 'react';
import { Download, Share, X, Smartphone, Monitor } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'sidebar' | 'subtle';
  className?: string;
  hideOnMobile?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  className = '',
  hideOnMobile = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  const displayClass = hideOnMobile ? 'hidden sm:inline-flex' : 'inline-flex';
  const buttonStyles =
    variant === 'header'
      ? `${displayClass} items-center gap-1.5 rounded-lg bg-[#E55A3C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#CF492D] active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer`
      : variant === 'sidebar'
        ? 'flex w-full items-center gap-2.5 rounded-lg bg-white/10 px-3 py-2.5 text-sm font-medium text-white hover:bg-white/15 transition whitespace-nowrap cursor-pointer'
        : `${displayClass} items-center gap-1.5 rounded-lg border border-[#1D3A40]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#1D3A40] hover:bg-[#F4F6F8] transition whitespace-nowrap shrink-0 cursor-pointer`;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`${buttonStyles} ${className}`}
        title="Instalar Taxis Unidos"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>Instalar</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 text-[#1D2630] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/icon.svg"
                  alt="Taxis Unidos"
                  className="h-12 w-12 rounded-xl"
                />
                <div>
                  <h3 className="text-lg font-bold text-[#1D2630]">
                    Instalar Taxis Unidos
                  </h3>
                  <p className="text-xs text-slate-500">
                    Acceso directo en pantalla de inicio
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-slate-700">
              {isIOS ? (
                <div className="rounded-xl bg-[#F4F6F8] p-4">
                  <div className="mb-2 flex items-center gap-2 font-semibold text-[#1D3A40]">
                    <Share className="h-4 w-4" />
                    <span>En iPhone / iPad (Safari)</span>
                  </div>
                  <ol className="list-decimal space-y-1.5 pl-5 text-slate-600">
                    <li>Toca el botón <strong>Compartir</strong> en la barra de Safari.</li>
                    <li>Desplázate hacia abajo y toca <strong>Agregar a pantalla de inicio</strong>.</li>
                    <li>Confirma tocando <strong>Agregar</strong>.</li>
                  </ol>
                </div>
              ) : (
                <>
                  <div className="rounded-xl bg-[#F4F6F8] p-4">
                    <div className="mb-1.5 flex items-center gap-2 font-semibold text-[#1D3A40]">
                      <Smartphone className="h-4 w-4" />
                      <span>Android (Chrome / Edge)</span>
                    </div>
                    <p className="text-slate-600">
                      Abre el menú del navegador (tres puntos) y selecciona <strong>Instalar aplicación</strong> o <strong>Agregar a la pantalla principal</strong>.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F4F6F8] p-4">
                    <div className="mb-1.5 flex items-center gap-2 font-semibold text-[#1D3A40]">
                      <Monitor className="h-4 w-4" />
                      <span>Computadora (Chrome / Edge)</span>
                    </div>
                    <p className="text-slate-600">
                      Haz clic en el icono de instalación en la derecha de la barra de direcciones para abrir Taxis Unidos como aplicación independiente.
                    </p>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-xl bg-[#1D3A40] py-2.5 text-sm font-semibold text-white hover:bg-[#142B30] transition cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
