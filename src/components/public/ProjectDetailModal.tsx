import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Images,
  MapPin,
  Maximize2,
  MessageCircle,
  Sun,
  TrendingUp,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../../constants/company';
import type { PortfolioProject } from '../../types/solar';
import { formatBRL } from '../../utils/solarCalculations';

interface ProjectDetailModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const images = project?.images?.length ? project.images : [];
  const totalImages = images.length;
  const safeIndex = totalImages > 0 ? Math.min(activeIndex, totalImages - 1) : 0;
  const currentImage = images[safeIndex] ?? '';

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
    setZoomed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
          setZoomed(false);
        } else {
          onClose();
        }
      } else if (event.key === 'ArrowRight' && totalImages > 1) {
        setActiveIndex((prev) => (prev + 1) % totalImages);
        setZoomed(false);
      } else if (event.key === 'ArrowLeft' && totalImages > 1) {
        setActiveIndex((prev) => (prev - 1 + totalImages) % totalImages);
        setZoomed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, lightboxOpen, onClose, totalImages]);

  if (!project) return null;

  const whatsappLink = buildWhatsAppUrl(
    `Olá! Vi o projeto "${project.title}" (${project.powerKwp
      .toFixed(1)
      .replace('.', ',')} kWp · ${project.systemType}) no site da Mega Energia Solar e gostaria de um orçamento parecido.`
  );

  function goPrev() {
    if (totalImages <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalImages) % totalImages);
    setZoomed(false);
  }

  function goNext() {
    if (totalImages <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalImages);
    setZoomed(false);
  }

  return (
    <>
      {/* Main Project Detail Modal */}
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-[#060D17]/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-detail-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="relative w-full max-w-5xl rounded-3xl bg-white text-[#0B1622] shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
          {/* Header Bar */}
          <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-slate-200 bg-[#F8FAFC] shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B1622] text-[#FFB703] text-[11px] font-bold uppercase tracking-wider shrink-0">
                {project.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-slate-500 truncate">
                <MapPin className="w-3.5 h-3.5 text-[#FFB703] shrink-0" aria-hidden="true" />
                <span className="truncate">{project.city}</span>
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar detalhes do projeto"
              className="p-2 rounded-full text-slate-500 hover:text-[#0B1622] hover:bg-slate-200/70 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="overflow-y-auto p-5 sm:p-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              {/* Left Column: Photo Gallery */}
              <div className="lg:col-span-7 space-y-3.5">
                <div className="relative rounded-2xl overflow-hidden bg-[#0B1622] aspect-[16/10] border border-slate-200/80 group">
                  {currentImage && (
                    <img
                      src={currentImage}
                      alt={`${project.title} — foto ${safeIndex + 1} de ${totalImages}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}

                  {/* Clickable expand surface */}
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxOpen(true);
                      setZoomed(false);
                    }}
                    aria-label={`Ampliar foto ${safeIndex + 1} de ${totalImages}`}
                    className="absolute inset-0 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB703]"
                  />

                  {/* Top overlay controls */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B1622]/85 text-white text-xs font-semibold backdrop-blur-sm">
                      <Images className="w-3.5 h-3.5 text-[#FFB703]" aria-hidden="true" />
                      <span>
                        Foto {safeIndex + 1} de {totalImages}
                      </span>
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setLightboxOpen(true);
                        setZoomed(false);
                      }}
                      className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 hover:bg-[#FFB703] text-[#0B1622] text-xs font-bold shadow-md transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ampliar foto</span>
                    </button>
                  </div>

                  {/* Prev / Next arrows */}
                  {totalImages > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Foto anterior"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0B1622]/80 hover:bg-[#FFB703] text-white hover:text-[#0B1622] flex items-center justify-center transition-colors shadow-lg cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Próxima foto"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0B1622]/80 hover:bg-[#FFB703] text-white hover:text-[#0B1622] flex items-center justify-center transition-colors shadow-lg cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnail Strip */}
                {totalImages > 1 && (
                  <div
                    className="flex items-center gap-2.5 overflow-x-auto pb-1"
                    role="list"
                    aria-label="Miniaturas das fotos do projeto"
                  >
                    {images.map((imgUrl, idx) => {
                      const isActive = idx === safeIndex;
                      return (
                        <button
                          key={`${project.id}-thumb-${idx}`}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Selecionar foto ${idx + 1} de ${totalImages}`}
                          aria-pressed={isActive}
                          className={`relative w-20 h-15 sm:w-24 sm:h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                            isActive
                              ? 'border-[#FFB703] ring-2 ring-[#FFB703]/40 scale-[1.02]'
                              : 'border-slate-200 opacity-75 hover:opacity-100 hover:border-slate-400'
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`Miniatura ${idx + 1} — ${project.title}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                <p className="text-xs text-slate-500">
                  Clique sobre a imagem ou em <strong className="text-[#0B1622]">Ampliar foto</strong> para visualizar em tela cheia com zoom.
                </p>
              </div>

              {/* Right Column: Clear Technical Info & CTA */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <h2
                    id="project-detail-title"
                    className="font-display font-bold text-2xl sm:text-[26px] text-[#0B1622] leading-tight mb-3"
                  >
                    {project.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {project.summary}
                  </p>
                </div>

                {/* Technical Spec Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5 sm:p-4 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
                      <Zap className="w-3.5 h-3.5 text-[#FFB703] shrink-0" aria-hidden="true" />
                      <span className="truncate">Potência Instalada</span>
                    </div>
                    <p className="font-mono font-bold text-base sm:text-xl text-[#0B1622] tabular-nums">
                      {project.powerKwp.toFixed(1).replace('.', ',')} kWp
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5 sm:p-4 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
                      <Sun className="w-3.5 h-3.5 text-[#FFB703] shrink-0" aria-hidden="true" />
                      <span className="truncate">Placas Solares</span>
                    </div>
                    <p className="font-mono font-bold text-base sm:text-xl text-[#0B1622] tabular-nums">
                      {project.modules} placas
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5 sm:p-4 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
                      <Cpu className="w-3.5 h-3.5 text-[#0B1622] shrink-0" aria-hidden="true" />
                      <span className="truncate">Tipo de Sistema</span>
                    </div>
                    <p className="font-display font-bold text-base sm:text-lg text-[#0B1622]">
                      {project.systemType}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#10B981]/10 border border-[#10B981]/30 p-3.5 sm:p-4 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
                      <TrendingUp className="w-3.5 h-3.5 text-[#10B981] shrink-0" aria-hidden="true" />
                      <span className="truncate">Economia Anual</span>
                    </div>
                    <p className="font-mono font-bold text-sm sm:text-lg text-emerald-700 tabular-nums leading-snug">
                      {formatBRL(project.annualSavings)}/ano
                    </p>
                  </div>
                </div>

                {/* Estimated Monthly Savings Highlight */}
                <div className="rounded-2xl bg-[#0B1622] text-white p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                      Economia mensal média estimada
                    </p>
                    <p className="font-mono font-bold text-lg text-[#FFB703] tabular-nums mt-0.5">
                      {formatBRL(Math.round(project.annualSavings / 12))}/mês
                    </p>
                  </div>
                  <span className="text-xs text-slate-300 text-right">
                    {project.city}
                  </span>
                </div>

                {/* WhatsApp CTA */}
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full bg-gradient-to-r from-[#FFB703] to-[#FF9500] hover:brightness-105 text-[#0B1622] font-bold text-sm shadow-md transition-all"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Quero um projeto parecido no WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox & Zoom Overlay */}
      {lightboxOpen && currentImage && (
        <div
          className="fixed inset-0 z-[70] bg-[#060D17]/95 flex flex-col justify-between p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Visualização ampliada — ${project.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setLightboxOpen(false);
              setZoomed(false);
            }
          }}
        >
          {/* Lightbox Top Bar */}
          <div className="flex items-center justify-between gap-4 text-white shrink-0">
            <div className="min-w-0">
              <p className="font-display font-bold text-sm sm:text-base truncate">
                {project.title}
              </p>
              <p className="text-xs text-slate-300 truncate">
                Foto {safeIndex + 1} de {totalImages} · {project.powerKwp.toFixed(1).replace('.', ',')} kWp · {project.modules} placas · {project.city}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? 'Reduzir zoom da foto' : 'Aumentar zoom da foto'}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="w-4 h-4" aria-hidden="true" />
                    <span>100%</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-4 h-4" aria-hidden="true" />
                    <span>Zoom 175%</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setZoomed(false);
                }}
                aria-label="Fechar visualização ampliada"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFB703] hover:bg-[#FFA600] text-[#0B1622] text-xs font-bold transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Fechar</span>
              </button>
            </div>
          </div>

          {/* Lightbox Image Viewport */}
          <div className="relative flex-1 min-h-0 flex items-center justify-center my-4 overflow-auto">
            {totalImages > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Foto anterior na visualização ampliada"
                className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/15 hover:bg-[#FFB703] text-white hover:text-[#0B1622] flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <img
              src={currentImage}
              alt={`${project.title} — visualização ampliada ${safeIndex + 1} de ${totalImages}`}
              referrerPolicy="no-referrer"
              onClick={() => setZoomed((z) => !z)}
              className={`rounded-2xl shadow-2xl transition-transform duration-300 select-none ${
                zoomed
                  ? 'max-w-none w-[155%] sm:w-[135%] cursor-zoom-out'
                  : 'max-h-[75vh] max-w-[90vw] object-contain cursor-zoom-in'
              }`}
            />

            {totalImages > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Próxima foto na visualização ampliada"
                className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/15 hover:bg-[#FFB703] text-white hover:text-[#0B1622] flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Lightbox Bottom Thumbnails */}
          {totalImages > 1 && (
            <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1 shrink-0">
              {images.map((imgUrl, idx) => (
                <button
                  key={`${project.id}-lb-thumb-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setZoomed(false);
                  }}
                  aria-label={`Ampliar foto ${idx + 1}`}
                  className={`w-16 h-12 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                    idx === safeIndex
                      ? 'border-[#FFB703] scale-105'
                      : 'border-white/20 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`Miniatura ampliada ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
