import { describe, it, expect } from 'vitest';
import {
  isVideoUrl,
  isVideoFile,
  isVideoItem,
  firstImageUrl,
  onlyImages,
} from './media';

const FOTO = 'https://res.cloudinary.com/demo/image/upload/v1/inventory/tv.jpg';
const VIDEO =
  'https://res.cloudinary.com/demo/video/upload/v1/inventory/tv-demo.mp4';

describe('media del inventario · fotos y videos', () => {
  it('reconoce videos por URL de Cloudinary, extensión o mimetype', () => {
    expect(isVideoUrl(VIDEO)).toBe(true);
    expect(isVideoUrl('https://cdn.x.com/a.MOV')).toBe(true);
    expect(isVideoUrl(FOTO)).toBe(false);
    expect(isVideoFile({ type: 'video/mp4' })).toBe(true);
    expect(isVideoFile({ type: 'image/webp' })).toBe(false);
    // Vista previa local (blob:) de un video nuevo: se reconoce por el archivo.
    expect(
      isVideoItem({ url: 'blob:http://x/1', file: { type: 'video/mp4' } })
    ).toBe(true);
    expect(isVideoItem({ id: 1, url: FOTO })).toBe(false);
  });

  it('la imagen principal salta los videos', () => {
    expect(firstImageUrl([{ url: VIDEO }, { url: FOTO }])).toBe(FOTO);
    expect(firstImageUrl([VIDEO, FOTO])).toBe(FOTO);
    expect(firstImageUrl([{ url: VIDEO }])).toBeNull();
    expect(firstImageUrl(undefined)).toBeNull();
  });

  it('onlyImages deja solo las fotos', () => {
    expect(onlyImages([VIDEO, FOTO])).toEqual([FOTO]);
    expect(onlyImages([{ url: FOTO }, { url: VIDEO }])).toEqual([
      { url: FOTO },
    ]);
  });
});
