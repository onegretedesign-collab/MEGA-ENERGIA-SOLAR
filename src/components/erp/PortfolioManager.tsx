import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImagePlus,
  Images,
  Link2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import type { PortfolioProject, PropertyType, SystemType } from '../../types/solar';
import {
  compressImageFileToDataUrl,
  estimateImagesPayloadSize,
  isValidImageSource,
  MAX_PORTFOLIO_IMAGES,
  MAX_TOTAL_IMAGES_CHARS,
  reorderImages,
  setCoverImage,
  validatePortfolioProjectInput,
} from '../../utils/portfolioUtils';
import { formatBRL } from '../../utils/solarCalculations';
import { ProjectDetailModal } from '../public/ProjectDetailModal';

interface ProjectFormState {
  title: string;
  city: string;
  category: PropertyType;
  systemType: SystemType;
  powerKwp: string;
  modules: string;
  annualSavings: string;
  summary: string;
  images: string[];
}

const EMPTY_FORM: ProjectFormState = {
  title: '',
  city: 'Quirinópolis - GO',
  category: 'Residencial',
  systemType: 'ON-GRID',
  powerKwp: '',
  modules: '',
  annualSavings: '',
  summary: '',
  images: [],
};

export function PortfolioManager() {
  const {
    projetosPortfolio,
    addProjetoPortfolio,
    updateProjetoPortfolio,
    deleteProjetoPortfolio,
  } = useErp();

  const [categoryFilter, setCategoryFilter] = useState<'Todos' | PropertyType>('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [previewProject, setPreviewProject] = useState<PortfolioProject | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Modal editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [urlInput, setUrlInput] = useState('');
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredProjects = useMemo(() => {
    const queryText = searchTerm.trim().toLowerCase();
    return projetosPortfolio.filter((proj) => {
      if (categoryFilter !== 'Todos' && proj.category !== categoryFilter) {
        return false;
      }
      if (!queryText) return true;
      return (
        proj.title.toLowerCase().includes(queryText) ||
        proj.city.toLowerCase().includes(queryText) ||
        proj.summary.toLowerCase().includes(queryText)
      );
    });
  }, [projetosPortfolio, categoryFilter, searchTerm]);

  const totalPhotos = useMemo(
    () => projetosPortfolio.reduce((acc, p) => acc + p.images.length, 0),
    [projetosPortfolio]
  );

  const totalKwp = useMemo(
    () => projetosPortfolio.reduce((acc, p) => acc + p.powerKwp, 0),
    [projetosPortfolio]
  );

  const payloadPercent = Math.min(
    100,
    Math.round((estimateImagesPayloadSize(form.images) / MAX_TOTAL_IMAGES_CHARS) * 100)
  );

  function showSuccess(message: string) {
    setFeedbackBanner(message);
    window.setTimeout(() => {
      setFeedbackBanner((current) => (current === message ? null : current));
    }, 4500);
  }

  function openCreateModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setUrlInput('');
    setFormErrors([]);
    setPhotoError(null);
    setEditorOpen(true);
  }

  function openEditModal(project: PortfolioProject) {
    setEditingId(project.id);
    setForm({
      title: project.title,
      city: project.city,
      category: project.category,
      systemType: project.systemType,
      powerKwp: String(project.powerKwp),
      modules: String(project.modules),
      annualSavings: String(project.annualSavings),
      summary: project.summary,
      images: [...project.images],
    });
    setUrlInput('');
    setFormErrors([]);
    setPhotoError(null);
    setEditorOpen(true);
  }

  function closeEditor() {
    setEditorOpen(false);
    setEditingId(null);
    setFormErrors([]);
    setPhotoError(null);
  }

  async function processSelectedFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setPhotoError(null);
    const availableSlots = MAX_PORTFOLIO_IMAGES - form.images.length;
    if (availableSlots <= 0) {
      setPhotoError(`Limite de ${MAX_PORTFOLIO_IMAGES} fotos atingido para este projeto.`);
      return;
    }

    const filesToProcess = files.slice(0, availableSlots);
    const ignoredCount = files.length - filesToProcess.length;

    setUploadingPhotos(true);
    try {
      const compressed: string[] = [];
      const errors: string[] = [];
      let runningPayload = estimateImagesPayloadSize(form.images);

      for (const file of filesToProcess) {
        try {
          const dataUrl = await compressImageFileToDataUrl(file);
          if (runningPayload + dataUrl.length > MAX_TOTAL_IMAGES_CHARS) {
            errors.push(
              `"${file.name}" excederia o limite de armazenamento deste projeto. Remova uma foto ou envie menos imagens.`
            );
            continue;
          }
          runningPayload += dataUrl.length;
          compressed.push(dataUrl);
        } catch (err) {
          errors.push(
            err instanceof Error ? err.message : `Não foi possível processar "${file.name}".`
          );
        }
      }

      if (compressed.length > 0) {
        setForm((prev) => ({
          ...prev,
          images: [...prev.images, ...compressed].slice(0, MAX_PORTFOLIO_IMAGES),
        }));
      }

      if (ignoredCount > 0) {
        errors.push(
          `${ignoredCount} arquivo(s) ignorado(s) porque o limite é de ${MAX_PORTFOLIO_IMAGES} fotos por projeto.`
        );
      }

      if (errors.length > 0) {
        setPhotoError(errors.join(' '));
      }
    } finally {
      setUploadingPhotos(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  function handleAddPhotoUrl() {
    setPhotoError(null);
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    if (form.images.length >= MAX_PORTFOLIO_IMAGES) {
      setPhotoError(`Limite de ${MAX_PORTFOLIO_IMAGES} fotos atingido para este projeto.`);
      return;
    }
    if (!isValidImageSource(trimmed)) {
      setPhotoError('Informe um link de imagem válido começando com https://, http:// ou /.');
      return;
    }
    if (form.images.includes(trimmed)) {
      setPhotoError('Esta foto já foi adicionada ao projeto.');
      return;
    }

    setForm((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    setUrlInput('');
  }

  function handleRemoveImage(index: number) {
    setPhotoError(null);
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  }

  function handleMoveImage(fromIndex: number, toIndex: number) {
    setForm((prev) => ({
      ...prev,
      images: reorderImages(prev.images, fromIndex, toIndex),
    }));
  }

  function handleSetCover(index: number) {
    setForm((prev) => ({
      ...prev,
      images: setCoverImage(prev.images, index),
    }));
  }

  async function handleSaveProject(e: React.FormEvent) {
    e.preventDefault();
    setFormErrors([]);

    const payload = {
      title: form.title.trim(),
      city: form.city.trim(),
      category: form.category,
      systemType: form.systemType,
      powerKwp: Number(form.powerKwp.replace(',', '.')),
      modules: Math.round(Number(form.modules)),
      annualSavings: Math.round(Number(form.annualSavings.replace(',', '.'))),
      summary: form.summary.trim(),
      images: form.images,
    };

    const validation = validatePortfolioProjectInput(payload);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateProjetoPortfolio(editingId, payload);
        showSuccess(`Projeto "${payload.title}" atualizado na página Projetos.`);
      } else {
        await addProjetoPortfolio(payload);
        showSuccess(`Projeto "${payload.title}" publicado na página Projetos.`);
      }
      closeEditor();
    } catch {
      setFormErrors(['Não foi possível salvar o projeto. Verifique sua conexão e tente novamente.']);
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete(id: string) {
    const target = projetosPortfolio.find((p) => p.id === id);
    await deleteProjetoPortfolio(id);
    setConfirmDeleteId(null);
    if (target) {
      showSuccess(`Projeto "${target.title}" removido da página Projetos.`);
    }
  }

  return (
    <div className="space-y-6">
      {/* Feedback Toast Banner */}
      {feedbackBanner && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center justify-between gap-3 text-sm text-emerald-900"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" aria-hidden="true" />
            <span className="font-medium">{feedbackBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            aria-label="Fechar aviso"
            className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Summary & Primary Action */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Projetos Publicados
          </p>
          <p className="font-mono font-bold text-2xl text-[#0B192C] mt-1 tabular-nums">
            {projetosPortfolio.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Exibidos na seção Projetos do site</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Fotos no Portfólio
          </p>
          <p className="font-mono font-bold text-2xl text-[#0B192C] mt-1 tabular-nums">
            {totalPhotos}
          </p>
          <p className="text-xs text-slate-500 mt-1">Com galeria ampliada e zoom</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Potência Exibida
          </p>
          <p className="font-mono font-bold text-2xl text-[#10B981] mt-1 tabular-nums">
            {totalKwp.toFixed(1).replace('.', ',')} kWp
          </p>
          <p className="text-xs text-slate-500 mt-1">Soma das usinas em destaque</p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por título, cidade ou descrição..."
              aria-label="Buscar projetos do portfólio"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0B192C] focus:outline-none focus:ring-2 focus:ring-[#FFB703]"
            />
          </div>

          <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80 self-start">
            {(['Todos', 'Residencial', 'Comercial', 'Rural'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                aria-pressed={categoryFilter === cat}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#0B192C] text-white'
                    : 'text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFB703] hover:bg-[#FFA600] text-[#0B192C] font-bold text-sm shadow-sm transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Novo Projeto</span>
        </button>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-10 text-center space-y-3">
          <Images className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
          <div>
            <p className="font-display font-bold text-base text-[#0B192C]">
              Nenhum projeto encontrado
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Adicione um novo projeto ou limpe os filtros para visualizar todos os itens do portfólio.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B192C] text-white text-sm font-semibold hover:bg-[#102A43] cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Adicionar primeiro projeto</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const coverImage = project.images[0] ?? '';
            const isDeleting = confirmDeleteId === project.id;

            return (
              <article
                key={project.id}
                className="rounded-2xl overflow-hidden border border-slate-200 bg-white flex flex-col shadow-xs"
              >
                <div className="relative aspect-[4/3] bg-[#0B1622] overflow-hidden">
                  {coverImage && (
                    <img
                      src={coverImage}
                      alt={`${project.title} — capa`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B1622]/85 text-white text-xs font-semibold backdrop-blur-sm">
                    <Images className="w-3.5 h-3.5 text-[#FFB703]" aria-hidden="true" />
                    <span>
                      {project.images.length} {project.images.length === 1 ? 'foto' : 'fotos'}
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1622]/90 via-[#0B1622]/40 to-transparent p-4 flex items-end justify-between text-white">
                    <span className="font-mono text-base font-bold text-[#FFB703] tabular-nums">
                      {project.powerKwp.toFixed(1).replace('.', ',')} kWp
                    </span>
                    <span className="text-xs font-medium text-slate-200">
                      {project.systemType} · {project.modules} placas
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 mb-1">
                      {project.category} · {project.city}
                    </p>
                    <h3 className="font-display font-bold text-base text-[#0B192C] mb-1.5">
                      {project.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {project.summary}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Economia anual estimada</span>
                      <span className="font-mono font-bold text-[#10B981] text-sm tabular-nums">
                        {formatBRL(project.annualSavings)}/ano
                      </span>
                    </div>

                    {isDeleting ? (
                      <div className="rounded-xl bg-red-50 border border-red-200 p-3 space-y-2.5">
                        <p className="text-xs font-semibold text-red-800">
                          Remover este projeto da página Projetos?
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleConfirmDelete(project.id)}
                            className="flex-1 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                          >
                            Confirmar exclusão
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(project)}
                          aria-label={`Editar projeto ${project.title}`}
                          className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#0B192C] hover:bg-[#102A43] text-white text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewProject(project)}
                          aria-label={`Visualizar projeto ${project.title}`}
                          className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-[#0B192C] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Ampliar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(project.id)}
                          aria-label={`Excluir projeto ${project.title}`}
                          className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-700 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Excluir</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060D17]/75 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-editor-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeEditor();
          }}
        >
          <div className="w-full max-w-3xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 bg-[#0B192C] text-white flex items-center justify-between gap-4 shrink-0">
              <div>
                <h2 id="portfolio-editor-title" className="font-display font-bold text-lg">
                  {editingId ? 'Editar Projeto do Portfólio' : 'Novo Projeto para a Página Projetos'}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  As alterações serão refletidas automaticamente na estrutura da página Projetos.
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                aria-label="Fechar formulário de projeto"
                className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body + Pinned Footer */}
            <form onSubmit={handleSaveProject} noValidate className="flex-1 min-h-0 flex flex-col">
              <div className="overflow-y-auto p-6 space-y-6 flex-1">
              {formErrors.length > 0 && (
                <div
                  role="alert"
                  className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-1 text-sm text-red-800"
                >
                  <div className="flex items-center gap-2 font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Verifique os campos antes de salvar:</span>
                  </div>
                  <ul className="list-disc pl-5 text-xs space-y-0.5">
                    {formErrors.map((err) => (
                      <li key={err}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Project Details Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="proj-title"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Título do Projeto *
                  </label>
                  <input
                    id="proj-title"
                    type="text"
                    required
                    maxLength={140}
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Ex.: Residência Jardim das Palmeiras"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B192C] focus:outline-none focus:ring-2 focus:ring-[#FFB703]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="proj-city"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Cidade / Estado *
                  </label>
                  <input
                    id="proj-city"
                    type="text"
                    required
                    maxLength={80}
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    placeholder="Ex.: Quirinópolis - GO"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B192C] focus:outline-none focus:ring-2 focus:ring-[#FFB703]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="proj-category"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Categoria *
                    </label>
                    <select
                      id="proj-category"
                      value={form.category}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, category: e.target.value as PropertyType }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B192C] bg-white focus:outline-none focus:ring-2 focus:ring-[#FFB703]"
                    >
                      <option value="Residencial">Residencial</option>
                      <option value="Comercial">Comercial</option>
                      <option value="Rural">Rural</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="proj-system"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Sistema *
                    </label>
                    <select
                      id="proj-system"
                      value={form.systemType}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, systemType: e.target.value as SystemType }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B192C] bg-white focus:outline-none focus:ring-2 focus:ring-[#FFB703]"
                    >
                      <option value="ON-GRID">ON-GRID</option>
                      <option value="OFF-GRID">OFF-GRID</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 sm:col-span-2">
                  <div>
                    <label
                      htmlFor="proj-kwp"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Potência (kWp) *
                    </label>
                    <input
                      id="proj-kwp"
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      value={form.powerKwp}
                      onChange={(e) => setForm((p) => ({ ...p, powerKwp: e.target.value }))}
                      placeholder="Ex.: 9.9"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-[#0B192C] focus:outline-none focus:ring-2 focus:ring-[#FFB703]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="proj-modules"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Placas (qtd) *
                    </label>
                    <input
                      id="proj-modules"
                      type="number"
                      step="1"
                      min="1"
                      required
                      value={form.modules}
                      onChange={(e) => setForm((p) => ({ ...p, modules: e.target.value }))}
                      placeholder="Ex.: 18"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-[#0B192C] focus:outline-none focus:ring-2 focus:ring-[#FFB703]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="proj-savings"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Economia/ano (R$) *
                    </label>
                    <input
                      id="proj-savings"
                      type="number"
                      step="1"
                      min="0"
                      required
                      value={form.annualSavings}
                      onChange={(e) => setForm((p) => ({ ...p, annualSavings: e.target.value }))}
                      placeholder="Ex.: 14200"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-[#0B192C] focus:outline-none focus:ring-2 focus:ring-[#FFB703]"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="proj-summary"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Descrição e Detalhes Técnicos *
                  </label>
                  <textarea
                    id="proj-summary"
                    rows={3}
                    required
                    maxLength={600}
                    value={form.summary}
                    onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                    placeholder="Descreva o tipo de telhado/solo, economia obtida, equipamentos instalados e resultados para o cliente..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B192C] focus:outline-none focus:ring-2 focus:ring-[#FFB703]"
                  />
                  <p className="text-[11px] text-slate-400 text-right mt-1">
                    {form.summary.length} / 600 caracteres
                  </p>
                </div>
              </div>

              {/* Multi-Photo Upload Section */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-sm text-[#0B192C]">
                      Fotos do Projeto ({form.images.length}/{MAX_PORTFOLIO_IMAGES})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Envie uma ou várias fotos do celular ou computador. A primeira foto será usada como capa do card.
                    </p>
                  </div>
                  {form.images.length > 0 && (
                    <span className="text-[11px] font-mono text-slate-500">
                      Espaço usado: {payloadPercent}%
                    </span>
                  )}
                </div>

                {/* Upload Dropzone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    if (e.dataTransfer.files?.length) {
                      void processSelectedFiles(e.dataTransfer.files);
                    }
                  }}
                  className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                    dragActive
                      ? 'border-[#FFB703] bg-[#FFB703]/10'
                      : 'border-slate-300 bg-[#F8FAFC]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    id="proj-photos-input"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        void processSelectedFiles(e.target.files);
                      }
                    }}
                    className="sr-only"
                  />
                  <Upload className="w-7 h-7 text-slate-400 mx-auto mb-2" aria-hidden="true" />
                  <p className="text-sm font-semibold text-[#0B192C]">
                    Arraste fotos aqui ou selecione do seu dispositivo
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 mb-3">
                    Compatível com galeria/câmera de celular e arquivos do computador (JPG, PNG, WEBP)
                  </p>
                  <button
                    type="button"
                    disabled={uploadingPhotos || form.images.length >= MAX_PORTFOLIO_IMAGES}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B192C] hover:bg-[#102A43] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4 text-[#FFB703]" aria-hidden="true" />
                    <span>
                      {uploadingPhotos
                        ? 'Otimizando fotos...'
                        : 'Selecionar fotos do celular ou computador'}
                    </span>
                  </button>
                </div>

                {/* Optional Image URL Input */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Link2
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="Ou cole o link direto de uma imagem (https://...)"
                      aria-label="Link direto de imagem"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs text-[#0B192C] focus:outline-none focus:ring-2 focus:ring-[#FFB703]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddPhotoUrl}
                    disabled={!urlInput.trim() || form.images.length >= MAX_PORTFOLIO_IMAGES}
                    className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-[#0B192C] cursor-pointer shrink-0"
                  >
                    Adicionar link
                  </button>
                </div>

                {photoError && (
                  <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                    {photoError}
                  </p>
                )}

                {/* Uploaded Thumbnails Grid */}
                {form.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {form.images.map((imgSrc, idx) => (
                      <div
                        key={`editor-img-${idx}`}
                        className={`rounded-xl overflow-hidden border bg-[#0B1622] flex flex-col ${
                          idx === 0 ? 'border-[#FFB703] ring-2 ring-[#FFB703]/40' : 'border-slate-200'
                        }`}
                      >
                        <div className="relative aspect-[4/3]">
                          <img
                            src={imgSrc}
                            alt={`Foto ${idx + 1} do projeto`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          {idx === 0 && (
                            <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#FFB703] text-[#0B192C] text-[10px] font-bold uppercase">
                              Capa
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            aria-label={`Remover foto ${idx + 1}`}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="bg-white px-2 py-1.5 flex items-center justify-between gap-1 text-[11px]">
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveImage(idx, idx - 1)}
                              aria-label={`Mover foto ${idx + 1} para esquerda`}
                              className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 text-slate-700 cursor-pointer"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === form.images.length - 1}
                              onClick={() => handleMoveImage(idx, idx + 1)}
                              aria-label={`Mover foto ${idx + 1} para direita`}
                              className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 text-slate-700 cursor-pointer"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {idx !== 0 ? (
                            <button
                              type="button"
                              onClick={() => handleSetCover(idx)}
                              aria-label={`Definir foto ${idx + 1} como capa`}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-amber-50 text-amber-700 font-semibold cursor-pointer"
                            >
                              <Star className="w-3 h-3" aria-hidden="true" />
                              <span>Capa</span>
                            </button>
                          ) : (
                            <span className="text-[10px] font-semibold text-slate-400 pr-1">
                              Principal
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              </div>

              {/* Pinned Footer Actions */}
              <div className="px-6 py-4 border-t border-slate-200 bg-[#F8FAFC] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingPhotos}
                  className="px-6 py-2.5 rounded-xl bg-[#FFB703] hover:bg-[#FFA600] disabled:opacity-60 text-[#0B192C] font-bold text-sm shadow-sm cursor-pointer"
                >
                  {saving
                    ? 'Salvando...'
                    : editingId
                    ? 'Salvar Alterações'
                    : 'Publicar Projeto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Detail Modal (same expandable experience visitors see) */}
      <ProjectDetailModal project={previewProject} onClose={() => setPreviewProject(null)} />
    </div>
  );
}
