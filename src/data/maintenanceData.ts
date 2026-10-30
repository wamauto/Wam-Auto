import { MaintenanceServiceItem } from '../types';

export const MAINTENANCE_CATEGORIES = [
  {
    id: 'vidange_filtres',
    name: 'Vidange & Filtration',
    icon: 'Droplets',
    description: 'Remplacement des fluides vitaux et de tous les filtres pour garantir longévité et performances moteur.'
  },
  {
    id: 'freinage',
    name: 'Système de Freinage',
    icon: 'Disc',
    description: 'Contrôle et remplacement des pièces d’usure de freinage pour une sécurité sans compromis.'
  },
  {
    id: 'moteur',
    name: 'Moteur & Courroies',
    icon: 'Wrench',
    description: 'Allumage, préchauffage, courroies d’accessoires et distributions.'
  },
  {
    id: 'electrique',
    name: 'Électricité & Visibilité',
    icon: 'Zap',
    description: 'Batteries 12V, ampoules et balais pour rouler par tous les temps.'
  },
  {
    id: 'electronique',
    name: 'Diagnostic & Électronique Spécifique',
    icon: 'Cpu',
    description: 'Apprentissages, codages d’injecteurs, lecture kilométrique réelle et remises à zéro.'
  },
  {
    id: 'autre',
    name: 'Formules Complètes & Autres',
    icon: 'Sparkles',
    description: 'Packs tout-en-un avantageux et demandes sur mesure sur devis.'
  }
] as const;

export const MAINTENANCE_SERVICES: MaintenanceServiceItem[] = [
  // 1. Diagnostic & Électronique
  {
    id: 'codage-injecteur',
    name: 'Codage injecteur',
    price: 40,
    hasAsterisk: true,
    category: 'electronique',
    categoryLabel: 'Diagnostic & Électronique',
    description: 'Programmation et enregistrement des codes d’étalonnage de vos nouveaux injecteurs dans le calculateur moteur (ECU).'
  },
  {
    id: 'lecture-km-reel',
    name: 'Lecture du kilométrage réel',
    price: 25,
    hasAsterisk: true,
    category: 'electronique',
    categoryLabel: 'Diagnostic & Électronique',
    description: 'Interrogation approfondie de calculateurs multiples (ABS, BSI, clé, boîte) pour vérifier l’absence de trucage kilométrique.'
  },
  {
    id: 'reset-temoin',
    name: 'Remise à zéro du témoin d’entretien',
    price: 10,
    hasAsterisk: true,
    category: 'vidange_filtres',
    categoryLabel: 'Vidange & Filtres',
    description: 'Réinitialisation électronique du compteur de révision (clé d’entretien ou message vidange).'
  },

  // 2. Vidange et filtres
  {
    id: 'vidange-huile-filtre',
    name: 'Vidange (huile + filtre)',
    price: 30,
    hasAsterisk: false,
    category: 'vidange_filtres',
    categoryLabel: 'Vidange & Filtres',
    description: 'Vidange par gravité ou aspiration avec remplacement du joint de bouchon et du filtre à huile.',
    badge: 'Incontournable'
  },
  {
    id: 'filtre-air',
    name: 'Filtre à air',
    price: 10,
    hasAsterisk: false,
    category: 'vidange_filtres',
    categoryLabel: 'Vidange & Filtres',
    description: 'Remplacement du filtre à air moteur pour préserver le mélange air/carburant et la consommation.'
  },
  {
    id: 'filtre-habitacle',
    name: 'Filtre habitacle (pollen)',
    price: 10,
    hasAsterisk: false,
    category: 'vidange_filtres',
    categoryLabel: 'Vidange & Filtres',
    description: 'Remplacement du filtre à pollen pour un air sain et prévenir la buée sur le pare-brise.'
  },
  {
    id: 'filtre-carburant',
    name: 'Filtre à carburant',
    price: 15,
    hasAsterisk: false,
    category: 'vidange_filtres',
    categoryLabel: 'Vidange & Filtres',
    description: 'Purge et changement du filtre gasoil ou essence pour protéger pompe HP et injecteurs.'
  },
  {
    id: 'vidange-ldr',
    name: 'Vidange liquide de refroidissement',
    price: 40,
    hasAsterisk: true,
    category: 'vidange_filtres',
    categoryLabel: 'Vidange & Filtres',
    description: 'Vidange, rinçage et purge du circuit de refroidissement pour éviter les surchauffes moteur.'
  },
  {
    id: 'vidange-boite',
    name: 'Vidange boîte de vitesses',
    price: 50,
    hasAsterisk: true,
    category: 'vidange_filtres',
    categoryLabel: 'Vidange & Filtres',
    description: 'Remplacement de l’huile de transmission manuelle ou automatique selon modèle.'
  },

  // 3. Freinage
  {
    id: 'plaquettes-essieu',
    name: 'Plaquettes de frein (par essieu)',
    price: 25,
    unit: 'par essieu',
    hasAsterisk: false,
    category: 'freinage',
    categoryLabel: 'Freinage',
    description: 'Remplacement des plaquettes avant ou arrière, nettoyage des étriers et dépoussiérage.'
  },
  {
    id: 'disques-plaquettes-essieu',
    name: 'Disques + plaquettes (par essieu)',
    price: 60,
    unit: 'par essieu',
    hasAsterisk: false,
    category: 'freinage',
    categoryLabel: 'Freinage',
    description: 'Pose neuve des disques ventilés ou pleins et des plaquettes avec contrôle des coulisseaux.',
    badge: 'Sécurité'
  },
  {
    id: 'purge-frein',
    name: 'Purge du liquide de frein',
    price: 25,
    hasAsterisk: false,
    category: 'freinage',
    categoryLabel: 'Freinage',
    description: 'Remplacement et purge sous pression du liquide DOT4 / DOT5.1 pour une pédale ferme.'
  },

  // 4. Électrique
  {
    id: 'batterie',
    name: 'Batterie 12V',
    price: 10,
    hasAsterisk: false,
    category: 'electrique',
    categoryLabel: 'Électrique',
    description: 'Remplacement et réapprentissage de la batterie 12V (systèmes Start & Stop inclus).'
  },
  {
    id: 'ampoule',
    name: 'Ampoule (unité)',
    price: 5,
    unit: 'l’unité',
    hasAsterisk: false,
    category: 'electrique',
    categoryLabel: 'Électrique',
    description: 'Changement d’ampoule feux de croisement, route, stop, clignotant ou antibrouillard.'
  },
  {
    id: 'balais-essuie-glace',
    name: 'Balais d’essuie-glace (unité)',
    price: 10,
    unit: 'l’unité',
    hasAsterisk: false,
    category: 'electrique',
    categoryLabel: 'Électrique',
    description: 'Installation et vérification des balais d’essuie-glaces avant ou arrière.'
  },

  // 5. Moteur
  {
    id: 'bougies-allumage',
    name: 'Bougies d’allumage (essence, unité)',
    price: 10,
    unit: 'l’unité',
    hasAsterisk: false,
    category: 'moteur',
    categoryLabel: 'Moteur',
    description: 'Remplacement des bougies d’allumage avec serrage au couple pour un démarrage parfait.'
  },
  {
    id: 'bougies-prechauffage',
    name: 'Bougies de préchauffage (diesel, unité)',
    price: 15,
    unit: 'l’unité',
    hasAsterisk: true,
    category: 'moteur',
    categoryLabel: 'Moteur',
    description: 'Démontage soigné et pose de bougies de préchauffage neuves sur motorisation diesel.'
  },
  {
    id: 'courroie-accessoires',
    name: 'Courroie d’accessoires',
    price: 40,
    hasAsterisk: true,
    category: 'moteur',
    categoryLabel: 'Moteur',
    description: 'Remplacement de la courroie alternateur / climatisation et contrôle du galet tendeur.'
  },
  {
    id: 'kit-distribution',
    name: 'Kit de distribution',
    price: 'devis',
    hasAsterisk: true,
    category: 'moteur',
    categoryLabel: 'Moteur',
    description: 'Changement courroie de distribution, galets et pompe à eau (tarif sur devis selon modèle et motorisation).'
  },

  // 6. Autre & Packs
  {
    id: 'kit-accessoires',
    name: 'Kit accessoires',
    price: 110,
    hasAsterisk: false,
    category: 'autre',
    categoryLabel: 'Packs & Autre',
    description: 'Pose complète de la courroie d’accessoires et des galets enrouleurs/tendeurs.'
  },
  {
    id: 'formule-entretien-complet',
    name: 'Formule Entretien Complet',
    price: 90,
    hasAsterisk: false,
    category: 'autre',
    categoryLabel: 'Packs & Autre',
    description: 'Vidange huile + filtre, remplacement de tous les filtres (air, habitacle, carburant), contrôle des niveaux, diagnostic électronique complet et vérification générale du véhicule.',
    badge: 'Pack Tout-en-un'
  },
  {
    id: 'autre-prestation',
    name: 'Autre prestation personnalisée',
    price: 'devis',
    hasAsterisk: false,
    category: 'autre',
    categoryLabel: 'Packs & Autre',
    description: 'Toute autre intervention mécanique légère, entretien spécifique ou accessoire sur mesure.'
  }
];

export const MAINTENANCE_NOTICE = {
  laborOnlyNotice: "Les tarifs indiqués correspondent uniquement à la main d'œuvre.",
  asteriskExplanation: 'Tarifs de main d’œuvre exprimés en euros TTC. Le sigle (*) indique une prestation dont la durée ou la faisabilité dépend de l’accessibilité spécifique du moteur ou du modèle.',
  freeTravelNote: 'Déplacement offert sur toute la Métropole Européenne de Lille et agglomération. Intervention possible dans l’ensemble des Hauts-de-France (Nord, Pas-de-Calais).'
};

export const PARTS_PURCHASE_PROCESS = {
  laborOnlyNotice: "Tarif uniquement la main d'œuvre (hors pièces détachées)",
  steps: [
    {
      step: 1,
      title: 'Le client fait sa demande',
      desc: 'Vous remplissez le formulaire avec votre véhicule et les prestations souhaitées, puis cliquez sur "Envoyer ma demande".'
    },
    {
      step: 2,
      title: 'Rappel technicien (lendemain tout au plus)',
      desc: 'Un technicien WAM Auto vous recontacte le lendemain tout au plus avec le tarif exact et garanti des pièces adaptées à votre véhicule.'
    },
    {
      step: 3,
      title: 'Validation & Lien de paiement bancaire',
      desc: 'Si vous êtes d’accord avec le prix, vous réalisez le règlement en premier temps de la pièce via un lien de paiement bancaire sécurisé.'
    },
    {
      step: 4,
      title: 'Réception & Confirmation du rendez-vous',
      desc: 'La pièce arrive : le technicien vous prévient immédiatement pour confirmer le rendez-vous ou convenir d’une autre date si le colis arrive après celle demandée.'
    }
  ],
  guarantee: 'Toute erreur de pièce est intégralement remboursée par WAM Auto.'
};
