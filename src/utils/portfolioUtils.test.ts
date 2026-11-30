import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estimateImagesPayloadSize,
  isValidImageSource,
  MAX_PORTFOLIO_IMAGES,
  normalizeImageList,
  reorderImages,
  setCoverImage,
  validatePortfolioProjectInput,
} from './portfolioUtils';

test('isValidImageSource accepts https, local paths, and valid base64 data URLs', () => {
  assert.equal(isValidImageSource('https://example.com/foto.jpg'), true);
  assert.equal(isValidImageSource('/src/assets/images/solar.jpg'), true);
  assert.equal(isValidImageSource('data:image/jpeg;base64,/9j/4AAQSkZJRg=='), true);
  assert.equal(isValidImageSource('javascript:alert(1)'), false);
  assert.equal(isValidImageSource('//evil.example/img.png'), false);
  assert.equal(isValidImageSource(''), false);
});

test('normalizeImageList deduplicates, removes invalid sources, and caps at MAX_PORTFOLIO_IMAGES', () => {
  const input = [
    '/img1.jpg',
    '/img1.jpg',
    'invalid-url',
    '/img2.jpg',
    '/img3.jpg',
    '/img4.jpg',
    '/img5.jpg',
    '/img6.jpg',
    '/img7.jpg',
    '/img8.jpg',
    '/img9.jpg',
  ];
  const result = normalizeImageList(input);
  assert.equal(result.length, MAX_PORTFOLIO_IMAGES);
  assert.equal(result[0], '/img1.jpg');
  assert.equal(result[7], '/img8.jpg');
});

test('reorderImages and setCoverImage keep list intact and move target to cover', () => {
  const photos = ['/a.jpg', '/b.jpg', '/c.jpg'];
  assert.deepEqual(reorderImages(photos, 0, 2), ['/b.jpg', '/c.jpg', '/a.jpg']);
  assert.deepEqual(setCoverImage(photos, 2), ['/c.jpg', '/a.jpg', '/b.jpg']);
  assert.deepEqual(setCoverImage(photos, 0), ['/a.jpg', '/b.jpg', '/c.jpg']);
});

test('validatePortfolioProjectInput accepts valid project and rejects missing/oversized fields', () => {
  const validProject = {
    title: 'Usina Comercial Quirinópolis',
    city: 'Quirinópolis - GO',
    category: 'Comercial' as const,
    systemType: 'ON-GRID' as const,
    powerKwp: 45.5,
    modules: 82,
    annualSavings: 64200,
    summary: 'Sistema instalado em telhado metálico com monitoramento remoto em tempo real.',
    images: ['/img-a.jpg', '/img-b.jpg'],
  };
  assert.equal(validatePortfolioProjectInput(validProject).valid, true);

  const missingPhotos = validatePortfolioProjectInput({ ...validProject, images: [] });
  assert.equal(missingPhotos.valid, false);
  assert.ok(missingPhotos.errors.some((e) => e.includes('pelo menos 1 foto')));

  const oversizedPayload = validatePortfolioProjectInput({
    ...validProject,
    images: [
      `data:image/jpeg;base64,${'A'.repeat(250_000)}`,
      `data:image/jpeg;base64,${'B'.repeat(250_000)}`,
      `data:image/jpeg;base64,${'C'.repeat(250_000)}`,
      `data:image/jpeg;base64,${'D'.repeat(100_000)}`,
    ],
  });
  assert.equal(oversizedPayload.valid, false);
  assert.ok(estimateImagesPayloadSize(validProject.images) < 100);
});
