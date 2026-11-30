import type { PortfolioProject, PropertyType, SystemType } from '../types/solar';

export const MAX_PORTFOLIO_IMAGES = 8;
export const MAX_IMAGE_STRING_LENGTH = 260_000;
export const MAX_TOTAL_IMAGES_CHARS = 760_000;

const VALID_CATEGORIES: PropertyType[] = ['Residencial', 'Comercial', 'Rural'];
const VALID_SYSTEM_TYPES: SystemType[] = ['ON-GRID', 'OFF-GRID'];

export type PortfolioProjectInput = Omit<PortfolioProject, 'id' | 'ownerId' | 'createdAt'>;

export interface PortfolioValidationResult {
  valid: boolean;
  errors: string[];
}

export function isValidImageSource(src: string): boolean {
  const trimmed = src.trim();
  if (trimmed.length < 4 || trimmed.length > MAX_IMAGE_STRING_LENGTH) {
    return false;
  }
  if (trimmed.startsWith('data:image/')) {
    return /^data:image\/(jpeg|jpg|png|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/.test(trimmed);
  }
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return true;
  }
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  return false;
}

export function normalizeImageList(images: string[], fallbackImage?: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of images) {
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    if (!trimmed || seen.has(trimmed) || !isValidImageSource(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    result.push(trimmed);
    if (result.length >= MAX_PORTFOLIO_IMAGES) {
      break;
    }
  }

  if (result.length === 0 && fallbackImage && isValidImageSource(fallbackImage)) {
    result.push(fallbackImage.trim());
  }

  return result;
}

export function reorderImages(images: string[], fromIndex: number, toIndex: number): string[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= images.length ||
    toIndex >= images.length ||
    fromIndex === toIndex
  ) {
    return [...images];
  }
  const copy = [...images];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function setCoverImage(images: string[], index: number): string[] {
  if (index <= 0 || index >= images.length) {
    return [...images];
  }
  return reorderImages(images, index, 0);
}

export function estimateImagesPayloadSize(images: string[]): number {
  return images.reduce((acc, item) => acc + item.length, 0);
}

export function validatePortfolioProjectInput(
  input: PortfolioProjectInput
): PortfolioValidationResult {
  const errors: string[] = [];

  const title = input.title.trim();
  const city = input.city.trim();
  const summary = input.summary.trim();

  if (title.length < 3 || title.length > 140) {
    errors.push('Informe um título entre 3 e 140 caracteres.');
  }
  if (city.length < 2 || city.length > 80) {
    errors.push('Informe a cidade do projeto (ex.: Quirinópolis - GO).');
  }
  if (!VALID_CATEGORIES.includes(input.category)) {
    errors.push('Selecione uma categoria válida (Residencial, Comercial ou Rural).');
  }
  if (!VALID_SYSTEM_TYPES.includes(input.systemType)) {
    errors.push('Selecione um tipo de sistema válido (ON-GRID ou OFF-GRID).');
  }
  if (!Number.isFinite(input.powerKwp) || input.powerKwp <= 0 || input.powerKwp > 100_000) {
    errors.push('Informe uma potência instalada válida em kWp.');
  }
  if (!Number.isFinite(input.modules) || input.modules < 1 || input.modules > 100_000) {
    errors.push('Informe a quantidade de placas (mínimo 1).');
  }
  if (
    !Number.isFinite(input.annualSavings) ||
    input.annualSavings < 0 ||
    input.annualSavings > 100_000_000
  ) {
    errors.push('Informe uma economia anual estimada válida em R$.');
  }
  if (summary.length < 10 || summary.length > 600) {
    errors.push('Informe uma descrição entre 10 e 600 caracteres.');
  }

  if (!Array.isArray(input.images) || input.images.length === 0) {
    errors.push('Adicione pelo menos 1 foto do projeto.');
  } else {
    if (input.images.length > MAX_PORTFOLIO_IMAGES) {
      errors.push(`É permitido no máximo ${MAX_PORTFOLIO_IMAGES} fotos por projeto.`);
    }
    const invalidImage = input.images.find((img) => !isValidImageSource(img));
    if (invalidImage !== undefined) {
      errors.push('Uma ou mais fotos possuem formato inválido ou excedem o tamanho máximo.');
    }
    if (estimateImagesPayloadSize(input.images) > MAX_TOTAL_IMAGES_CHARS) {
      errors.push(
        'O conjunto de fotos ultrapassou o limite de armazenamento do projeto. Remova uma foto ou envie imagens menores.'
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Falha ao ler arquivo de imagem.'));
      }
    };
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo selecionado.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Formato de imagem não suportado pelo navegador.'));
    img.src = src;
  });
}

/**
 * Compresses any uploaded image (mobile camera photo or desktop file) onto an HTML canvas
 * so it stays crisp for lightbox viewing while safely fitting inside Firestore and localStorage limits.
 */
export async function compressImageFileToDataUrl(
  file: File,
  options?: { maxDimension?: number; targetMaxChars?: number }
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`O arquivo "${file.name}" não é uma imagem válida.`);
  }

  const maxDimStart = options?.maxDimension ?? 1280;
  const targetMaxChars = options?.targetMaxChars ?? 160_000;
  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  const attemptDimensions = [maxDimStart, 1024, 820];
  const attemptQualities = [0.8, 0.7, 0.58, 0.46];

  let lastResult = rawDataUrl;

  for (const maxDim of attemptDimensions) {
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Não foi possível processar a imagem neste navegador.');
    }

    ctx.fillStyle = '#0B1622';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of attemptQualities) {
      const encoded = canvas.toDataURL('image/jpeg', quality);
      lastResult = encoded;
      if (encoded.length <= targetMaxChars) {
        return encoded;
      }
    }
  }

  if (lastResult.length > MAX_IMAGE_STRING_LENGTH) {
    throw new Error(
      `A imagem "${file.name}" permaneceu muito grande após a compressão. Tente outra foto.`
    );
  }

  return lastResult;
}
