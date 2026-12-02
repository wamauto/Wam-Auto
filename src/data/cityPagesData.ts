import { CityPageId } from '../types';

export interface CityPageConfig {
  id: CityPageId;
  slug: string;
  cityName: string;
  postalCode: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  heroBadge: string;
  introParagraphs: [string, string, string];
  neighborhoodsNote: string;
  bookingCityValue: string;
}

export const CITY_PAGES: CityPageConfig[] = [
  {
    id: 'city-roubaix',
    slug: '/mecanicien-domicile-roubaix',
    cityName: 'Roubaix',
    postalCode: '59100',
    h1: 'Mécanicien à domicile à Roubaix',
    metaTitle: 'Mécanicien à domicile à Roubaix (59100) – Mécanique & entretien | WAM Auto',
    metaDescription:
      'Mécanicien à domicile à Roubaix : vidange, freins, distribution, embrayage, batterie, démarreur, alternateur et diagnostic auto. Déplacement offert 7j/7 sur Roubaix et la MEL.',
    heroBadge: 'Intervention 7j/7 à Roubaix (59100) · Déplacement offert',
    introParagraphs: [
      'Vous cherchez un mécanicien à domicile à Roubaix fiable et réactif sans devoir immobiliser votre voiture plusieurs jours au garage ? WAM Auto intervient directement devant votre domicile, dans votre allée ou sur votre lieu de travail partout à Roubaix : Centre, Barbieux, Nouveau Roubaix, L’Épeule, Pile, Sainte-Élisabeth ou encore Le Hutin. Votre véhicule reste garé sur place pendant que nous effectuons les réparations nécessaires avec un outillage professionnel complet.',
      'Nous prenons en charge l’entretien courant et toute la mécanique automobile à domicile sur véhicules thermiques, hybrides et électriques : vidange moteur avec remplacement des filtres (huile, air, habitacle, carburant), changement des plaquettes et disques de frein, remplacement de batterie 12V, démarreur, alternateur, bougies d’allumage ou de préchauffage, kit d’embrayage, distribution et recherche de panne par diagnostic électronique multimarque.',
      'Le déplacement est 100 % offert à Roubaix et sur toute la Métropole Européenne de Lille, avec des créneaux disponibles 7j/7 y compris en soirée. Vous bénéficiez de tarifs transparents sur la main d’œuvre, d’un accompagnement clair pour la fourniture des pièces détachées et de notre engagement diagnostic : pas de connexion = pas facturé.'
    ],
    neighborhoodsNote:
      'Secteurs couverts sans frais de déplacement : Roubaix Centre, Parc Barbieux, Épeule, Trichon, Fresnoy-Mackellerie, Pile, Hommelet, Entrepont et communes limitrophes.',
    bookingCityValue: '59100 Roubaix',
  },
  {
    id: 'city-tourcoing',
    slug: '/mecanicien-domicile-tourcoing',
    cityName: 'Tourcoing',
    postalCode: '59200',
    h1: 'Mécanicien à domicile à Tourcoing',
    metaTitle: 'Mécanicien à domicile à Tourcoing (59200) – Réparation & révision | WAM Auto',
    metaDescription:
      'Mécanicien à domicile à Tourcoing : vidange, freinage, distribution, embrayage, batterie, alternateur, démarreur et diagnostic OBD2. Déplacement gratuit 7j/7 sur la MEL.',
    heroBadge: 'Intervention 7j/7 à Tourcoing (59200) · Déplacement offert',
    introParagraphs: [
      'À Tourcoing, évitez les files d’attente en atelier et les frais de remorquage en cas de panne : WAM Auto déplace son atelier mobile directement à votre porte. Que vous résidiez dans le centre-ville de Tourcoing, au Brun-Pain, aux Francs, au Blanc-Seau, à la Croix-Rouge, au Virolois ou du côté de la Bourgogne, notre technicien intervient à l’adresse de votre choix sur simple rendez-vous.',
      'Notre mécanicien à domicile réalise à Tourcoing toutes vos opérations d’entretien et de réparation mécanique : vidange complète et révision selon le carnet constructeur, remplacement de disques et plaquettes de frein, purge du liquide de frein, distribution, embrayage, courroie d’accessoires, démarreur, alternateur, batterie et diagnostic électronique approfondi pour tout voyant allumé.',
      'Disponible 7j/7 avec des créneaux adaptés à votre emploi du temps (matin, après-midi et soirée jusqu’à 23h30 hors vendredi après-midi), WAM Auto vous offre le déplacement sur tout Tourcoing et la MEL. Vous connaissez le tarif de main d’œuvre à l’avance et réglez en toute confiance après contrôle.'
    ],
    neighborhoodsNote:
      'Secteurs couverts sans frais de déplacement : Tourcoing Centre, Blanc-Seau, Flocon, Pont-Rompu, Virolois, Épidème, Phalempins, Bourgogne et environs.',
    bookingCityValue: '59200 Tourcoing',
  },
  {
    id: 'city-lille',
    slug: '/mecanicien-domicile-lille',
    cityName: 'Lille',
    postalCode: '59000',
    h1: 'Mécanicien à domicile à Lille',
    metaTitle: 'Mécanicien à domicile à Lille (59000) – Entretien, freins & mécanique | WAM Auto',
    metaDescription:
      'Mécanicien à domicile à Lille : vidange, plaquettes et disques, distribution, embrayage, batterie, démarreur, alternateur et diag auto. Déplacement offert 7j/7 sur Lille et MEL.',
    heroBadge: 'Intervention 7j/7 à Lille (59000 / 59800) · Déplacement offert',
    introParagraphs: [
      'Faire entretenir ou réparer sa voiture à Lille devient simple avec WAM Auto : inutile de traverser la métropole ou de perdre votre journée dans un garage. Nous intervenons directement chez vous, dans votre cour, parking privé ou au pied de votre lieu de travail dans tous les quartiers lillois — Vieux-Lille, Vauban, Wazemmes, Moulins, Lille-Sud, Fives, Saint-Maurice Pellevoisin, Bois-Blancs, Lomme ou Hellemmes.',
      'Nos interventions couvrent l’ensemble de la mécanique et de l’entretien automobile à domicile : vidange huile et tous filtres, freinage complet (disques, plaquettes, purge), remplacement de batterie 12V, démarreur et alternateur, bougies, courroie d’accessoires, kit de distribution, embrayage ainsi que le diagnostic électronique multimarque sur véhicules essence, diesel, hybrides et 100 % électriques.',
      'En tant que service de proximité basé au cœur de la métropole, WAM Auto vous offre intégralement le déplacement à Lille et dans toute la MEL, 7 jours sur 7. Nos prix main d’œuvre sont fixes et transparents, et en diagnostic électronique, l’absence de connexion calculateur n’est jamais facturée.'
    ],
    neighborhoodsNote:
      'Secteurs couverts sans frais de déplacement : Lille-Centre, Vieux-Lille, Wazemmes, Vauban-Esquermes, Fives, Saint-Maurice, Moulins, Lomme et Hellemmes.',
    bookingCityValue: '59000 Lille',
  },
  {
    id: 'city-croix',
    slug: '/mecanicien-domicile-croix',
    cityName: 'Croix',
    postalCode: '59170',
    h1: 'Mécanicien à domicile à Croix',
    metaTitle: 'Mécanicien à domicile à Croix (59170) – Garage mobile & entretien | WAM Auto',
    metaDescription:
      'Votre mécanicien à domicile à Croix (59170), siège de WAM Auto : vidange, freins, distribution, embrayage, batterie, alternateur, démarreur et diagnostic 7j/7.',
    heroBadge: 'Siège à Croix (59170) · Intervention express 7j/7 · Déplacement offert',
    introParagraphs: [
      'Installé directement à Croix au 10 rue Blanche (59170), WAM Auto vous assure une réactivité maximale pour toute intervention de mécanique à domicile sur Croix et ses quartiers résidentiels : Saint-Pierre, Centre, Beaumont, Mackellerie, Planche-Épinoy ou aux abords du Parc Barbieux. Votre véhicule est pris en charge sur votre emplacement de stationnement habituel.',
      'Nous assurons toutes les prestations mécaniques et électroniques sans passer par un garage traditionnel : vidange et révision complète, remplacement des freins avant et arrière, batterie 12V, alternateur, démarreur, bougies, courroies, kit de distribution, embrayage et diagnostic valise pro pour identifier instantanément la cause d’un voyant ou d’une panne.',
      'Avec WAM Auto à Croix, le déplacement est offert sur l’ensemble de la commune et de la Métropole Européenne de Lille, avec une disponibilité 7j/7 en journée et en soirée. Profitez d’un tarif main d’œuvre clair dès 10 € sur les petites opérations et d’un suivi rigoureux pour chaque pièce commandée.'
    ],
    neighborhoodsNote:
      'Intervention locale directe depuis notre siège de Croix (59170), ainsi qu’à Wasquehal, Hem, Villeneuve-d’Ascq et Roubaix sans frais de déplacement.',
    bookingCityValue: '59170 Croix',
  },
  {
    id: 'city-villeneuve-dascq',
    slug: "/mecanicien-domicile-villeneuve-dascq",
    cityName: "Villeneuve-d'Ascq",
    postalCode: '59650',
    h1: "Mécanicien à domicile à Villeneuve-d'Ascq",
    metaTitle: "Mécanicien à domicile à Villeneuve-d'Ascq (59650) – Entretien & diag | WAM Auto",
    metaDescription:
      "Mécanicien à domicile à Villeneuve-d'Ascq : vidange, freins, distribution, embrayage, batterie, démarreur, alternateur et diagnostic auto. Déplacement offert 7j/7 sur la MEL.",
    heroBadge: "Intervention 7j/7 à Villeneuve-d'Ascq (59650) · Déplacement offert",
    introParagraphs: [
      "Habitants, étudiants ou salariés travaillant à Villeneuve-d'Ascq, faites réparer ou réviser votre voiture directement sur votre parking à domicile ou sur votre lieu de travail grâce à WAM Auto. Nous couvrons chaque quartier villeneuvois : Ascq, Annappes, Flers-Bourg, Brigode, Cousinerie, Pont-de-Bois, Hôtel-de-Ville, Triolo, Résidence et Haute-Borne.",
      "Notre atelier mobile est équipé pour mener sur place les interventions essentielles de mécanique et d’entretien : vidange huile + filtres, remplacement des plaquettes et disques de frein, purge de freinage, batterie, démarreur, alternateur, bougies, courroie d’accessoires, distribution, embrayage et diagnostic électronique complet sur voitures thermiques, hybrides et électriques.",
      "Parce que Villeneuve-d'Ascq est au cœur de la Métropole Européenne de Lille, le déplacement est intégralement offert, 7 jours sur 7. Vous assistez à l’intervention, maîtrisez votre budget avec nos forfaits main d’œuvre connus d’avance et bénéficiez de créneaux horaires souples du matin jusqu’en soirée."
    ],
    neighborhoodsNote:
      "Secteurs couverts sans frais de déplacement : Ascq, Annappes, Brigode, Flers, Cousinerie, Triolo, Pont-de-Bois, Haute-Borne et Château.",
    bookingCityValue: "59650 Villeneuve-d'Ascq",
  },
  {
    id: 'city-wattrelos',
    slug: '/mecanicien-domicile-wattrelos',
    cityName: 'Wattrelos',
    postalCode: '59150',
    h1: 'Mécanicien à domicile à Wattrelos',
    metaTitle: 'Mécanicien à domicile à Wattrelos (59150) – Mécanique & révision | WAM Auto',
    metaDescription:
      'Mécanicien à domicile à Wattrelos : vidange, freinage, distribution, embrayage, batterie, alternateur, démarreur et diagnostic auto. Déplacement gratuit 7j/7 sur la MEL.',
    heroBadge: 'Intervention 7j/7 à Wattrelos (59150) · Déplacement offert',
    introParagraphs: [
      'À Wattrelos, plus besoin de déposer votre véhicule loin de chez vous ni de solliciter un proche pour vous conduire : le mécanicien à domicile WAM Auto se déplace chez vous dans tous les quartiers wattrelosiens — Centre, Beaulieu, Crétinier, Laboureur, Mousserie, Sapin-Vert ou Saint-Liévin — pour entretenir et dépanner votre voiture sur place.',
      'Nous effectuons l’ensemble des travaux de mécanique et d’entretien courant à domicile : vidange moteur et remplacement de tous les filtres, disques et plaquettes de frein, changement de batterie 12V, alternateur ou démarreur en panne, bougies, courroie d’accessoires, kit de distribution, embrayage et lecture électronique complète des calculateurs par valise pro.',
      'Comme pour l’ensemble de la Métropole Européenne de Lille, le déplacement à Wattrelos est 100 % offert et nos interventions sont assurées 7j/7. Chaque tarif affiché correspond clairement à la main d’œuvre, avec possibilité de commande de pièces vérifiées par nos soins ou de pose de vos pièces compatibles.'
    ],
    neighborhoodsNote:
      'Secteurs couverts sans frais de déplacement : Wattrelos Centre, Beaulieu, Crétinier, Laboureur, Mousserie, Sapin-Vert, Touquet-Saint-Gérard.',
    bookingCityValue: '59150 Wattrelos',
  },
];

export const CITY_PAGES_BY_ID: Record<CityPageId, CityPageConfig> = CITY_PAGES.reduce(
  (acc, city) => {
    acc[city.id] = city;
    return acc;
  },
  {} as Record<CityPageId, CityPageConfig>
);
