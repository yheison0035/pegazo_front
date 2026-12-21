import { describe, it, expect } from 'vitest';
import { toSpokenName } from '@/lib/bankSound';

// El banco manda los nombres en MAYÚSCULAS y la voz los deletrea. toSpokenName
// los pasa a "Tipo Título" para que se lean como palabra, no letra por letra.
describe('toSpokenName', () => {
  it('convierte MAYÚSCULAS a Tipo Título', () => {
    expect(toSpokenName('JUAN PEREZ')).toBe('Juan Perez');
  });

  it('respeta acentos y la ñ', () => {
    expect(toSpokenName('MARÍA MUÑOZ')).toBe('María Muñoz');
  });

  it('maneja nombres con varias palabras y partículas', () => {
    expect(toSpokenName('JUAN DE LA CRUZ')).toBe('Juan De La Cruz');
  });

  it('recorta espacios sobrantes', () => {
    expect(toSpokenName('  ANA  ')).toBe('Ana');
  });

  it('vacío o nulo devuelve cadena vacía', () => {
    expect(toSpokenName('')).toBe('');
    expect(toSpokenName(null)).toBe('');
    expect(toSpokenName(undefined)).toBe('');
  });

  it('también normaliza nombres ya en minúscula o mezclados', () => {
    expect(toSpokenName('pedro gómez')).toBe('Pedro Gómez');
    expect(toSpokenName('LuIsA')).toBe('Luisa');
  });
});
