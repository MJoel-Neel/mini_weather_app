import { describe, expect, it } from 'vitest';
import { corsHeaders, isOriginAllowed, parseAllowedOrigins } from '../src/cors';

describe('CORS', () => {
  const allowed = parseAllowedOrigins(
    ' https://app.example.com/ , http://localhost:5173,https://mini-*.vercel.app ',
  );

  it('normalise les origines (espaces, / final, casse)', () => {
    expect(allowed).toEqual([
      'https://app.example.com',
      'http://localhost:5173',
      'https://mini-*.vercel.app',
    ]);
  });

  it('accepte une origine exacte', () => {
    expect(isOriginAllowed('https://app.example.com', allowed)).toBe(true);
  });

  it('refuse une origine inconnue ou absente', () => {
    expect(isOriginAllowed('https://evil.example', allowed)).toBe(false);
    expect(isOriginAllowed(null, allowed)).toBe(false);
  });

  it('gère le joker dans l\'hôte sans traverser les points', () => {
    expect(isOriginAllowed('https://mini-git-feature-x.vercel.app', allowed)).toBe(true);
    expect(isOriginAllowed('https://mini-a.evil.com.vercel.app', allowed)).toBe(false);
    expect(isOriginAllowed('https://other.vercel.app', allowed)).toBe(false);
  });

  it('ne renvoie aucun en-tête CORS pour une origine refusée', () => {
    expect(corsHeaders('https://evil.example', allowed)['Access-Control-Allow-Origin']).toBeUndefined();
    expect(corsHeaders('https://app.example.com', allowed)['Access-Control-Allow-Origin']).toBe(
      'https://app.example.com',
    );
  });

  it('une variable vide donne une liste vide', () => {
    expect(parseAllowedOrigins(undefined)).toEqual([]);
    expect(parseAllowedOrigins('')).toEqual([]);
  });
});
