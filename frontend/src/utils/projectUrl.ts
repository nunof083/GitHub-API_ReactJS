/**
 * Utilitaires pour gérer les URLs de projet
 */

/**
 * Construit l'URL complète du projet à partir du token
 * @param token - Le token unique stocké en base de données
 * @returns L'URL complète du projet
 */
export const buildProjectUrl = (token: string): string => {
  const baseUrl = window.location.origin;
  return `${baseUrl}/jointproject/${token}`;
};

/**
 * Extrait le token d'une URL complète de projet
 * @param fullUrl - L'URL complète du projet
 * @returns Le token unique
 */
export const extractTokenFromUrl = (fullUrl: string): string => {
  const urlParts = fullUrl.split('/jointproject/');
  return urlParts.length > 1 ? urlParts[1] : fullUrl;
};

/**
 * Valide si une chaîne ressemble à un token de projet
 * @param token - La chaîne à valider
 * @returns true si c'est un token valide
 */
export const isValidProjectToken = (token: string): boolean => {
  // Un token généré par crypto.randomBytes(16).toString('hex') fait 32 caractères
  return /^[a-f0-9]{32}$/.test(token);
};
