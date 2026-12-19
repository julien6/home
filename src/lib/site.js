export const languages = ['en', 'fr'];
export const basePath = import.meta.env.BASE_URL;
export const withBase = (path = '') => `${basePath}${path.replace(/^\/+/, '')}`;
export const pagePath = (lang, path = '') => withBase(`${lang}/${path.replace(/^\/+/, '')}${path && !path.endsWith('/') ? '/' : ''}`);
export const isPreview = basePath.includes('/preview/');

// French fields are stored next to their original values, so reordering in the CMS cannot misassociate them.
export function localized(entry, lang) {
  if (lang !== 'fr') return entry;
  const result = { ...entry };
  for (const [key, value] of Object.entries(entry)) {
    if (key.endsWith('_fr') && typeof value === 'string' && value.trim()) result[key.slice(0, -3)] = value;
  }
  result._untranslated = Boolean((entry.title && !entry.title_fr) || (entry.description && !entry.description_fr));
  return result;
}
export const words = {
  en: {home:'Home', research:'Research', publications:'Publications', projects:'Projects', teaching:'Teaching', supervision:'Supervision', service:'Service', cv:'Curriculum vitae', news:'News', contact:'Contact', about:'About', recent:'Recent news', allNews:'All news', interests:'Research interests', skip:'Skip to content', menu:'Main navigation', language:'Language', more:'More information', download:'Download academic CV (PDF)', positions:'Positions', education:'Education', pending:'Details will be added here.', untranslated:'Translation coming soon', thesis:'Read my PhD thesis', email:'Email', 'awards':'Awards', talks:'Talks'},
  fr: {home:'Accueil', research:'Recherche', publications:'Publications', projects:'Projets', teaching:'Enseignement', supervision:'Encadrement', service:'Responsabilités', cv:'Parcours', news:'Actualités', contact:'Contact', about:'À propos', recent:'Actualités récentes', allNews:'Toutes les actualités', interests:'Thèmes de recherche', skip:'Aller au contenu', menu:'Navigation principale', language:'Langue', more:'En savoir plus', download:'Télécharger le CV académique (PDF)', positions:'Parcours professionnel', education:'Formation', pending:'Les informations seront ajoutées ici.', untranslated:'Traduction à venir', thesis:'Lire ma thèse', email:'Courriel', awards:'Distinctions', talks:'Conférences et séminaires'}
};
export const t = (lang, key) => words[lang]?.[key] || words.en[key] || key;
