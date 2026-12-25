/** Verified integrations shown in the public gallery. An entry is added only after the
 * integrator's URL has been checked; demonstrations by Radio du Futur are marked as such
 * and never presented as partners. */
export interface Integration {
  name: string;
  url: string;
  kind: 'demo' | 'site';
  description: { fr: string; en: string };
}
export const INTEGRATIONS: Integration[] = [
  {
    name: 'Atlas Connect — démonstration externe',
    url: 'https://carlosmatthewmadocchapman.github.io/atlas-des-petitions/connect-demo/',
    kind: 'demo',
    description: {
      fr: 'Démonstration Radio du Futur hébergée sur une origine externe (GitHub Pages) : l’iframe charge la sélection de production. Aucune implication de partenariat.',
      en: 'Radio du Futur demonstration hosted on an external origin (GitHub Pages): the iframe loads the production selection. No partnership is implied.',
    },
  },
];
