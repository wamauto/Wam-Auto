import { ToolProduct, ToolDomain, ToolDocument } from '../types';
import { PDF_EXTRA_CATALOG } from './pdfCatalogData';
import { PDF_NOEL_PACKS } from './pdfPacksData';
import { SODISE_IMG_BASE, SODISE_IMAGES } from './sodiseImages';
import { SODISE_DOC_BASE, SODISE_DOCS } from './sodiseDocs';

export const TOOL_DOMAINS: ToolDomain[] = [
  'Rangement & servantes',
  'Coffrets & outillage',
  'Levage & équipement d’atelier',
  'Pneumatique & compresseurs',
  'Électroportatif & consommables',
  'Batterie : chargeurs & boosters',
  'Éclairage',
  'Soudage',
  'Électricité & groupes électrogènes',
  'Chauffage d’atelier',
  'Nettoyage',
  'Fluides : vidange, gasoil, AdBlue',
  'Équipement véhicule',
  'EPI & vêtements de travail',
  'Signalisation & éclairage véhicule',
  'Jardin, hiver & extérieur',
  'Produits techniques & aérosols',
];

/**
 * Catalogue d'outillage multi-domaines WAM Auto (503 fiches PDF + Packs).
 * Tous les filtres (Marque, Type de produit, Domaine, Prix, Disponibilité, Recherche)
 * sont calculés dynamiquement à partir des produits ci-dessous.
 */
const FEATURED_CURATED_TOOLS: ToolProduct[] = [
  {
    id: 'sodiflash-kit-camera-recul-7hd',
    sku: 'Réf. 16465',
    name: 'Kit Caméra de recul écran couleur HD 7"',
    brand: 'SODIFLASH',
    productType: 'Kit caméra de recul',
    domain: 'Équipement véhicule',
    price: 199,
    inStock: true,
    stockLabel: 'En stock · Disponible',
    image: '/assets/aistudio/38985_1__184e9387.jpg',
    images: [
      '/assets/aistudio/38985_1__184e9387.jpg',
      '/assets/aistudio/Screenshot_20261201_191412_com_android_chrome_ChromeTabbedActivity_edit_300032739211267_f639d600.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Kit de caméra de recul filaire spécial bus, camions et véhicules 12/24 V (DC 12V–32V) : écran couleur HD 7", caméra IP69K grand angle 120° vision nocturne, câble 15 m et télécommande.',
    longDesc:
      'Spécialement conçu pour les bus, camions, utilitaires et véhicules 12/24V (tension acceptée DC 12V à 32V avec protection contre l’inversion de polarité), le kit Sodiflash Réf. 16465 associe un moniteur couleur digital HD 7" haute luminosité (450 cd/m², contraste 450:1, format PAL/NTSC/AUTO) et une caméra étanche IP69K jour/nuit à grand angle de 120° avec pare-soleil. Il dispose de 3 entrées vidéo (Cam1, Cam2, Cam3) dont 2 avec câble déclencheur automatique (marche arrière) et support en U orientable à ±30°.',
    specs: [
      'Composition du kit : 1 écran couleur HD 7" (17,8 cm), 1 caméra IP69K 120°, 1 câble de connexion rapide 15 m (4 broches), 1 faisceau d’alimentation, 1 télécommande',
      'Écran digital 7" HD (17,8 cm) · Résolution 800×RGB×480 · Luminosité 450 cd/m² · Contraste 450:1 · Menu multi-langage (français inclus)',
      '3 entrées vidéo (CAM1/CAM2/CAM3) avec 2 câbles « déclencheur » (AV2/AV3) pour activation automatique en marche arrière · Protection inversion de polarité',
      'Caméra filaire grand angle 120° · Vision nocturne · Pare-soleil intégré · Étanchéité IP69K',
      'Support en U orientable ±30° · Alimentation DC 12–32 V (12/24 V) · Dim. écran : 176 × 123 × 27 mm · Poids : 1,79 kg',
    ],
    documents: [
      {
        label: 'Fiche produit 16465 (PDF)',
        url: '/assets/aistudio/16465_-_Fiche_produit_09a2dd5f.pdf',
      },
      {
        label: 'Notice d’utilisation 16465 (PDF)',
        url: '/assets/aistudio/16465_-_Notice_d_utilisation_0993736c.pdf',
      },
      {
        label: 'Déclaration de conformité CE 16465 (PDF)',
        url: '/assets/aistudio/16465_-_D_claration_de_conformit__e772ca1d.pdf',
      },
    ],
    compatibility: 'Spécial bus, camions, utilitaires et véhicules 12V / 24V (DC 12–32V)',
    warranty: '2 ans fabricant',
    weightKg: 1.79,
    weightNote: 'Poids fiche',
    shippingRelayPrice: 6.32,
    shippingHomePrice: 10.96,
    featured: true,
  },
  {
    id: 'sodiflash-gyrophare-led-double-flash-12-24v',
    sku: 'Réf. 16301',
    name: 'Gyrophare LED DOUBLE FLASH 12/24V',
    brand: 'SODIFLASH',
    productType: 'Gyrophare LED',
    domain: 'Signalisation & éclairage véhicule',
    price: 22.9,
    inStock: true,
    stockLabel: 'En stock · Disponible',
    image: '/assets/aistudio/EME_112581__65b69b86.jpg',
    images: [
      '/assets/aistudio/EME_112581__65b69b86.jpg',
      '/assets/aistudio/Screenshot_20261201_192050_com_android_chrome_ChromeTabbedActivity_edit_302020307634693_debb86cb.jpg',
      '/assets/aistudio/Screenshot_20261201_192035_com_android_chrome_ChromeTabbedActivity_edit_301997208961769_8a7dd67b.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Gyrophare LED double flash bitension 12/24V haute puissance (45 LED · 4 950 lm max · 250 flashs/min) sur tige flexible anti-choc avec cabochon orange incassable en polycarbonate. Homologué ECE R65-R10, déparasité et IP66.',
    longDesc:
      'Modèle universel compatible John Deere, engins agricoles et véhicules industriels 12/24V DC (courant max 1,66A en 12V / 0,83A en 24V). Équipé de 45 LED SMD haute intensité sur dissipateur thermique aluminium (45W, jusqu’à 4 950 lumens, 250 flashs par minute) sous un cabochon orange incassable en polycarbonate. Conçu pour fonctionner de -30 °C à +50 °C avec montage sur tige flexible anti-choc.',
    specs: [
      'Technologie : 45 LED haute intensité (45W) · Mode double flash (250 flashs/min) · 4 950 lumens max',
      'Alimentation : Bitension 12 / 24 V DC (1,66A en 12V · 0,83A en 24V) · Température : -30 °C à +50 °C',
      'Homologation & protection : Homologué R65-R10 · Déparasité · Étanchéité IP66 · Cabochon orange polycarbonate incassable',
      'Montage & cotes : Sur tige flexible · Diamètre : Ø 129 mm · Hauteur : 211 mm · Poids : 0,700 kg',
    ],
    documents: [
      {
        label: 'Fiche produit 16301 (PDF)',
        url: '/assets/aistudio/16301_-_Fiche_produit_9d646cca.pdf',
      },
      {
        label: 'Notice d’utilisation 16301 (PDF)',
        url: '/assets/aistudio/16301_-_Notice_d_utilisation_6242feee.pdf',
      },
    ],
    compatibility: 'Compatible John Deere, tracteurs agricoles, engins et véhicules 12V / 24V',
    warranty: '3 ans',
    weightKg: 0.7,
    weightNote: 'Poids fiche',
    shippingRelayPrice: 4.51,
    shippingHomePrice: 9.48,
    featured: true,
  },
  {
    id: 'stilker-enrouleur-air-automatique-51323',
    sku: 'Réf. 51323',
    name: 'Enrouleur automatique métallique de tuyau d’air 20m + 1,5m',
    brand: 'STILKER',
    productType: 'Enrouleur tuyau d’air',
    domain: 'Pneumatique & compresseurs',
    price: 129,
    inStock: true,
    stockLabel: 'En stock · Disponible',
    image: '/assets/aistudio/S01551323_MAJSODISE_19e7bc8c.jpg',
    images: [
      '/assets/aistudio/S01551323_MAJSODISE_19e7bc8c.jpg',
      '/assets/aistudio/S01551323_1_MAJSODISE_a84b8af7.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Enrouleur automatique mural orientable métallique avec tuyau hybride PVC + NBR de 20 m (+ 1,5 m raccordement), Ø 8×12 mm, raccord 1/4", jusqu’à 20 bar. Livré avec 4 vis de fixation.',
    longDesc:
      'L’enrouleur automatique orientable de tuyau d’air Stilker (réf. 51323) assure un rangement optimal de votre tuyau pneumatique au mur, au plafond ou au sol grâce à son bras de guidage réglable par incréments de 90°. Déroulement fluide avec système de blocage à cliquet par intervalles réguliers et rembobinage automatique contrôlé (tirer environ 1/6 de tour pour rétracter en accompagnant le tuyau). Compatible avec l’embase pivotante Stilker réf. 51325.',
    specs: [
      'Longueur tuyau : 20 m (sortie) + 1,5 m (entrée raccordement compresseur)',
      'Tuyau hybride PVC + NBR ultra souple · Section 8 × 12 mm (Ø intérieur 8 mm)',
      'Raccord entrée / sortie d’air : 1/4" · Pression : jusqu’à 20 bar (travail 16 bar)',
      'Montage mural, plafond ou sol (4 vis incluses) · Bras orientable tous les 90°',
      'Dimensions : 340 × 370 × 100 mm · Poids : 8 kg · Châssis métallique compact',
    ],
    documents: [
      {
        label: 'Fiche produit (PDF)',
        url: '/assets/aistudio/51323_fiche_produit_S01551323_MAJSODISE_9e7e4f28.pdf',
      },
      {
        label: 'Notice d’utilisation & montage (PDF)',
        url: '/assets/aistudio/20631644_notice_S01551323_MAJSODISE_4a89ef37.pdf',
      },
      {
        label: 'Certificat de conformité CE (PDF)',
        url: '/assets/aistudio/20631645_Certificat_de_conformite_S01551323_MAJSODISE_b79ebf10.pdf',
      },
    ],
    compatibility: 'Compatible avec l’embase pivotante Stilker réf. 51325',
    warranty: '2 ans',
    weightKg: 8,
    weightNote: 'Poids fiche',
    shippingRelayPrice: 13.36,
    shippingHomePrice: 24.99,
    featured: true,
  },
  {
    id: 'stilker-embase-pivotante-51325',
    sku: 'Réf. 51325',
    name: 'Embase pivotante 360° pour enrouleur d’air 51323',
    brand: 'STILKER',
    productType: 'Embase pivotante',
    domain: 'Pneumatique & compresseurs',
    price: 31.9,
    inStock: true,
    stockLabel: 'En stock · Disponible',
    image: '/assets/aistudio/S01551325_MAJSODISE_22df786b.jpg',
    images: [
      '/assets/aistudio/S01551325_MAJSODISE_22df786b.jpg',
      '/assets/aistudio/S01551325_1_MAJSODISE_22b3d96b.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Embase pivotante à 360° conçue spécifiquement pour l’enrouleur automatique d’air Stilker réf. 51323. Structure métallique robuste (2,12 kg), installation simple et rotation fluide.',
    longDesc:
      'Cette embase pivotante Stilker (réf. 51325) optimise l’utilisation de votre enrouleur d’air réf. 51323 grâce à une rotation à 360° fluide et continue. Sa structure robuste de 2,12 kg assure un maintien optimal tout en permettant un ajustement rapide et une grande flexibilité au quotidien.',
    specs: [
      'Rotation à 360° fluide pour une flexibilité maximale dans l’atelier',
      'Type : Embase pivotante murale · Installation simple et rapide',
      'Structure métallique robuste pour une utilisation intensive et durable',
      'Poids : 2,12 kg · Conditionnement : boîte carton',
    ],
    documents: [
      {
        label: 'Fiche produit (PDF)',
        url: '/assets/aistudio/51325_fiche_produit_S01551325_MAJSODISE_a016d09d.pdf',
      },
    ],
    compatibility: 'Spécialement conçue pour l’enrouleur automatique Stilker réf. 51323',
    warranty: '2 ans',
    weightKg: 2.12,
    weightNote: 'Poids fiche',
    shippingRelayPrice: 6.71,
    shippingHomePrice: 16.34,
    featured: true,
  },
  {
    id: 'stilker-pack-enrouleur-51323-embase-51325',
    sku: 'Pack Réf. 51323 + 51325',
    name: 'Pack Enrouleur d’air 20m + 1,5m + Embase pivotante 360°',
    brand: 'STILKER',
    productType: 'Pack enrouleur + embase',
    domain: 'Pneumatique & compresseurs',
    price: 155,
    originalPrice: 160.9,
    inStock: true,
    stockLabel: 'En stock · Offre Pack',
    image: '/assets/aistudio/S01551323_MAJSODISE_19e7bc8c.jpg',
    images: [
      '/assets/aistudio/S01551323_MAJSODISE_19e7bc8c.jpg',
      '/assets/aistudio/S01551325_MAJSODISE_22df786b.jpg',
      '/assets/aistudio/S01551323_1_MAJSODISE_a84b8af7.jpg',
      '/assets/aistudio/S01551325_1_MAJSODISE_22b3d96b.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Pack complet prêt à poser : l’enrouleur automatique métallique 20m + 1,5m (réf. 51323) avec son embase pivotante à 360° (réf. 51325) à tarif avantageux de 155 € au lieu de 160,90 €.',
    longDesc:
      'Profitez d’une installation complète et orientable à 360° dans votre garage ou atelier avec ce pack réunissant l’enrouleur automatique de tuyau d’air Stilker 20m+1,5m (réf. 51323, tuyau hybride PVC/NBR 8×12 mm, 20 bar, raccord 1/4", 4 vis fournies) et son embase pivotante dédiée (réf. 51325, 2,12 kg).',
    specs: [
      'Inclus : 1 Enrouleur automatique tuyau d’air 20m + 1,5m (Réf. 51323) + 1 Embase pivotante 360° (Réf. 51325)',
      'Tuyau hybride PVC + NBR Ø 8×12 mm · Pression jusqu’à 20 bar · Raccord 1/4"',
      'Rotation complète à 360° grâce à l’embase robuste incluse (2,12 kg)',
      'Économie immédiate : 155 € le pack au lieu de 160,90 € séparément',
    ],
    documents: [
      {
        label: 'Fiche produit Enrouleur 51323 (PDF)',
        url: '/assets/aistudio/51323_fiche_produit_S01551323_MAJSODISE_9e7e4f28.pdf',
      },
      {
        label: 'Fiche produit Embase 51325 (PDF)',
        url: '/assets/aistudio/51325_fiche_produit_S01551325_MAJSODISE_a016d09d.pdf',
      },
      {
        label: 'Notice Enrouleur 51323 (PDF)',
        url: '/assets/aistudio/20631644_notice_S01551323_MAJSODISE_4a89ef37.pdf',
      },
      {
        label: 'Certificat conformité CE 51323 (PDF)',
        url: '/assets/aistudio/20631645_Certificat_de_conformite_S01551323_MAJSODISE_b79ebf10.pdf',
      },
    ],
    compatibility: 'Enrouleur 51323 + Embase pivotante 51325 (fixation mur, plafond ou sol)',
    warranty: '2 ans',
    weightKg: 10.12,
    weightNote: 'Poids cumulé fiche',
    shippingRelayPrice: 20.96,
    shippingHomePrice: 31.49,
    featured: true,
    isPack: true,
  },
  {
    id: 'stilker-servante-7-tiroirs-147-outils-83932',
    sku: 'Réf. 83932',
    name: 'Servante d’atelier 7 tiroirs · 147 outils (4 modules mousse)',
    brand: 'STILKER',
    productType: 'Servante d’atelier équipée',
    domain: 'Rangement & servantes',
    price: 599,
    inStock: true,
    stockLabel: 'En stock · Expédition sur devis',
    image: '/assets/aistudio/91ag94043_a88bd0f4.jpg',
    images: [
      '/assets/aistudio/91ag94043_a88bd0f4.jpg',
      '/assets/aistudio/Screenshot_20261128_165032_com_android_chrome_CustomTabActivity_edit_120603179721803_e91e4259.jpg',
      '/assets/aistudio/Screenshot_20261128_165008_com_android_chrome_CustomTabActivity_edit_120736202002426_77d7209c.jpg',
      '/assets/aistudio/Screenshot_20261128_165014_com_android_chrome_CustomTabActivity_edit_120699721883347_8a232352.jpg',
      '/assets/aistudio/Screenshot_20261128_165020_com_android_chrome_CustomTabActivity_edit_120663988724960_db15ead3.jpg',
      '/assets/aistudio/Screenshot_20261128_165026_com_android_chrome_CustomTabActivity_edit_120566034108339_a4f6c6f9.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Servante d’atelier professionnelle 7 tiroirs sur roulements à billes équipée de 147 outils répartis dans 4 grands modules mousse pleins. Charge maxi 205 kg · Poids ~ 60,5 kg.',
    longDesc:
      'Structure & mobilité : Dimensions hors tout 710 × 465 × 930 mm. Fermeture centralisée + blocage individuel des tiroirs sur roulements à billes. 4 roues Ø 125 mm dont 2 pivotantes (1 avec frein), poignée ergonomique intégrée au plan de travail. Charge maxi : 205 kg. Poids : ~ 60,5 kg.\n' +
      'Dimensions intérieures : 5 tiroirs 535 × 400 × 55 mm · 1 tiroir 535 × 400 × 125 mm · 1 tiroir 535 × 400 × 195 mm.\n\n' +
      'TIROIR 1 (Douilles, cliquets & embouts) : 17 douilles 1/2" (10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 27, 30, 32 mm) · 2 rallonges 1/2" (125 et 250 mm) · 1 adaptateur 1/2" · 1 cardan 1/2" · 18 embouts 1/4" (PH 1-2 / PZ 1-2 / Hex 3-4-5-6 / SL 4-5,5-6,5 mm / Torx® 8-10-15-20-25-27-30) · 8 douilles Torx® (E10-11-12-14-16-18-20-24) · 2 douilles à bougie 1/2" (16 et 21 mm) · 13 douilles 1/4" (4-4,5-5-5,5-6-7-8-9-10-11-12-13-14 mm) · 2 rallonges 1/4" (50 et 100 mm) · 1 rallonge coulissante 1/4" (115 mm) · 1 adaptateur 1/4" · 1 porte-embout 1/2" · 1 tournevis porte-embout · 17 embouts 8 mm (Hex 7-8-10-12-14 mm / SL 8-10-12 mm / PH 3-4 / PZ 3-4 / Torx® 40-45-50-55) · 5 douilles Torx® (E4-5-6-7-8) · 3 clés mâles (1,5-2-2,5 mm) · 1 cliquet 1/4" 72 dents · 1 cliquet 1/2" 72 dents.\n\n' +
      'TIROIR 2 (Clés mixtes) : 17 clés mixtes de 6 à 22 mm (6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 mm).\n\n' +
      'TIROIR 3 (Tournevis & clés mâles) : 5 tournevis plats (2×38, 4×100, 5×100, 6×125, 8×150 mm) · 5 tournevis Phillips® (PH2×38, PH0×75, PH1×100, PH2×125, PH3×150 mm) · 9 clés mâles Hex (1,5-2-2,5-3-4-5-6-8-10 mm) · 9 clés mâles Torx® (T10-15-20-25-27-30-40-45-50).\n\n' +
      'TIROIR 4 (Pinces & frappe) : 1 pince droite pour circlips extérieurs 180 mm · 1 pince droite pour circlips intérieurs 180 mm · 1 pince multiprise 245 mm · 1 pince droite à bec 1/2 rond 200 mm · 1 pince coupante 150 mm · 1 maillet · 1 marteau rivoir.',
    specs: [
      'Dimensions : 710 × 465 × 930 mm · Poids ~ 60,5 kg · Charge maxi : 205 kg',
      '7 tiroirs sur roulements à billes (5× 535×400×55 mm, 1× 535×400×125 mm, 1× 535×400×195 mm) avec fermeture centralisée & blocage individuel',
      '4 roues Ø 125 mm dont 2 pivotantes (1 avec frein) & poignée ergonomique intégrée au plan de travail',
      '147 outils inclus dans 4 grands modules mousse pleins (Douilles/Cliquets 1/2" & 1/4" 72 dents, 17 Clés mixtes 6–22 mm, Tournevis plats/Phillips® & Clés mâles Hex/Torx®, Pinces, Maillet & Marteau rivoir)',
      'Garantie : Servante 2 ans · Outillage 10 ans',
    ],
    compatibility: 'Idéale atelier mécanique automobile, utilitaires, poids lourds, agricole & maintenance',
    warranty: 'Servante 2 ans / Outillage 10 ans',
    weightKg: 60.5,
    weightNote: 'Poids fiche',
    shippingNote: 'Transporteur sur palette avec hayon, sur devis selon la ville',
    featured: true,
  },
  {
    id: 'stilker-servante-7-tiroirs-72520',
    sku: 'Réf. 72520',
    name: 'Servante d’atelier 7 tiroirs (vide)',
    brand: 'STILKER',
    productType: 'Servante d’atelier',
    domain: 'Rangement & servantes',
    price: 459,
    inStock: true,
    stockLabel: 'En stock · Livraison sur devis',
    image: '/assets/aistudio/S01572520_MAJSODISE_5b66a6db.jpg',
    images: [
      '/assets/aistudio/S01572520_MAJSODISE_5b66a6db.jpg',
      '/assets/aistudio/S01572520_1_MAJSODISE_7c732c58.jpg',
      '/assets/aistudio/S01572520_2_MAJSODISE_c0509d1f.jpg',
      '/assets/aistudio/S01572520_3_MAJSODISE_56a1246f.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Servante robuste et maniable à 7 tiroirs sur roulements à billes (ouverture 100 %, charge maxi 205 kg), fermeture centralisée à clé, plateau ABS avec emplacements tournevis/aérosols et flancs perforés.',
    longDesc:
      'Une servante robuste et maniable pour garder tout son outillage à portée de main. Elle dispose de 7 tiroirs de profondeurs différentes, des petits outils jusqu’aux pièces volumineuses, montés sur roulements à billes avec ouverture à 100 %. Sa fermeture centralisée verrouille l’ensemble d’un tour de clé avec blocage individuel par tiroir. Le plateau ABS intègre une poignée ergonomique et des emplacements pour 5 tournevis et 2 aérosols, tandis que les flancs perforés acceptent des crochets porte-outils.',
    specs: [
      'Dimensions : 710 × 465 × 930 mm (L × P × H) · Coloris bleu et noir',
      'Charge maximale : 205 kg · Tiroirs sur roulements à billes, ouverture à 100 %',
      '5 tiroirs de 535 × 400 × 55 mm (25 kg chacun) · 1 tiroir de 535 × 400 × 125 mm (35 kg) · 1 tiroir de 535 × 400 × 195 mm (45 kg)',
      'Fermeture centralisée à clé avec verrouillage individuel de chaque tiroir',
      'Plateau de travail en ABS avec 5 emplacements tournevis, 2 pour aérosols & poignée ergonomique intégrée',
      'Flancs perforés pour crochets porte-outils · 4 roues Ø 125 mm dont 2 pivotantes et 1 avec frein',
    ],
    compatibility: 'Idéale pour composer votre servante sur mesure avec vos propres outils ou modules mousse',
    warranty: '2 ans',
    weightKg: 38,
    weightNote: 'Poids estimé',
    shippingNote: 'Transporteur sur palette avec hayon, sur devis selon la ville',
    featured: true,
  },
  {
    id: 'stilker-servante-7-tiroirs-289-outils-83954',
    sku: 'Réf. 83954',
    name: 'Servante d’atelier 7 tiroirs · 289 outils (6 modules mousse)',
    brand: 'STILKER',
    productType: 'Servante d’atelier équipée',
    domain: 'Rangement & servantes',
    price: 1079,
    inStock: true,
    stockLabel: 'En stock · Livraison sur devis',
    image: '/assets/aistudio/S01572520_MAJSODISE_5b66a6db.jpg',
    images: [
      '/assets/aistudio/S01572520_MAJSODISE_5b66a6db.jpg',
      '/assets/aistudio/S01572520_1_MAJSODISE_7c732c58.jpg',
      '/assets/aistudio/S01572520_2_MAJSODISE_c0509d1f.jpg',
      '/assets/aistudio/S01572520_3_MAJSODISE_56a1246f.jpg',
      '/assets/aistudio/S01584286_MAJSODISE_e63bff54.jpg',
      '/assets/aistudio/247outil_c4e129e8.jpg',
      '/assets/aistudio/bk_O3VKTje51tbxNbD2Dn3H-1-max_a97bdcb4.jpg',
      '/assets/aistudio/IMG_20261129_125719_edit_172480916961433_6cb31372.jpg',
      '/assets/aistudio/247outilt_7fb91847.jpg',
      '/assets/aistudio/247_3a3a8b3e.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Servante d’atelier complète 7 tiroirs équipée de 289 outils Stilker rangés dans 6 modules mousse bicolores noir/bleu : mécanique générale, pneumatique roue (clé à choc, douilles jantes alu), clé dynamométrique, frappe, découpe et mesure.',
    longDesc:
      'Une servante complète, prête à l’emploi, pour l’atelier mécanique. Livrée équipée de 289 outils Stilker rangés dans des modules en mousse bicolore noir et bleu : chaque outil a son emplacement dédié pour repérer immédiatement tout outil manquant. L’équipement couvre la mécanique générale, la roue avec l’outillage pneumatique, le serrage dynamométrique, la frappe, la découpe et la mesure.',
    specs: [
      'Dimensions : 710 × 465 × 930 mm (L × P × H) · Charge maximale : 205 kg',
      '7 tiroirs (ouverture 100 % sur roulements à billes) : 5× 535×400×55 mm (25 kg), 1× 535×400×125 mm (35 kg), 1× 535×400×195 mm (45 kg)',
      'Fermeture centralisée à clé avec verrouillage individuel de chaque tiroir',
      'Plateau ABS avec emplacements pour 5 tournevis et 2 aérosols + poignée ergonomique intégrée',
      'Flancs perforés pour crochets porte-outils · 4 roues Ø 125 mm dont 2 pivotantes et 1 avec frein',
      '289 outils Stilker inclus en 6 modules mousse bicolores noir et bleu (mécanique, pneumatique, serrage, frappe, découpe, mesure)',
    ],
    moduleDetails: [
      {
        title: 'Module tournevis',
        items: [
          'Tournevis plats : SL3×75, SL4×100, SL5×75, SL6×100, SL8×150',
          'Tournevis cruciformes : PH0×75, PH1×75, PH2×125, PH3×150 · Tournevis courts : SL6×38, PH2×38',
          'Tournevis Torx : T10×75, T15×100, T20×100, T25×100, T27×100, T30×125, T40×150',
          'Tournevis à cliquet porte-embouts · Coffret d’embouts de vissage · Coffret d’embouts de précision avec manche',
        ],
      },
      {
        title: 'Module douilles et cliquets',
        items: [
          'Douilles 1/2" de 15 à 32 mm · Douilles longues de 14, 15, 17, 19 et 22 mm · Douilles bougie de 16 et 21 mm',
          'Douilles 1/4" de 4 à 13 mm (dont 4,5 et 5,5 mm) · Douilles longues 1/4" de 6 à 13 mm · Douilles de 10 à 14 mm',
          'Douilles-embouts Torx T8 à T40, XZN M5 à M12, 6 pans H2 à H10, Pozidriv PZ0–PZ3, Phillips PH0–PH3, plats SL4 & SL6',
          '3 cliquets à manche bi-matière · Tournevis porte-douilles · Rallonges, cardans, adaptateurs, poignée coulissante en T & assortiment d’embouts',
        ],
      },
      {
        title: 'Module clés',
        items: [
          '17 clés mixtes de 6 à 22 mm',
          '8 clés polygonales contre-coudées de 6×7 à 20×22 mm',
        ],
      },
      {
        title: 'Module pneumatique et serrage',
        items: [
          'Clé à choc pneumatique 1/2" · Cliquet pneumatique · Clé dynamométrique',
          '10 douilles à choc · 3 douilles à choc protégées pour jantes alu · Adaptateur et clé coudée',
        ],
      },
      {
        title: 'Module mesure, découpe et finition',
        items: [
          'Scie à métaux avec lame 12" · Pied à coulisse · Mètre ruban 3 m · Cutter avec lames de rechange',
          '3 limes : plate, demi-ronde et ronde · 5 burins et chasse-goupilles',
          'Jeu de clés Allen à tête sphérique · Jeu de clés Torx T10 à T50 · Tige aimantée télescopique · Tournevis testeur',
        ],
      },
      {
        title: 'Module pinces et frappe',
        items: [
          'Pince universelle · Pince coupante diagonale · Pince à becs longs · Pince multiprise · Pince coupe-câble · Tenaille · Pince étau · Ciseaux',
          'Marteau de mécanicien manche hickory · Maillet à embouts manche hickory',
        ],
      },
    ],
    compatibility: 'Atelier mécanique complet, intervention roue/pneumatique, garage automobile & maintenance pro',
    warranty: 'Servante 2 ans / Outillage 10 ans',
    weightKg: 80,
    weightNote: 'Poids estimé',
    shippingNote: 'Transporteur sur palette avec hayon, sur devis selon la ville',
    featured: true,
  },
  {
    id: 'drakkar-servante-7-tiroirs-72530',
    sku: 'Réf. 72530',
    name: 'Servante d’atelier DRAKKAR 7 tiroirs (vide)',
    brand: 'DRAKKAR',
    productType: 'Servante d’atelier',
    domain: 'Rangement & servantes',
    price: 589,
    inStock: true,
    stockLabel: 'En stock · Livraison sur devis',
    image: '/assets/aistudio/094cf1601a283a46bf377959002a_023eb704.jpg',
    images: ['/assets/aistudio/094cf1601a283a46bf377959002a_023eb704.jpg'],
    imageFit: 'contain',
    shortDesc:
      'Servante robuste en acier au design Drakkar rouge et noir avec grand visuel viking, poignées affleurantes en acier, charge maxi 400 kg, 7 tiroirs à ouverture 100 % sur roulements à billes et panneau porte-outils perforé latéral.',
    longDesc:
      'Une servante robuste au design Drakkar rouge et noir, avec un grand visuel viking sur la façade. Ses poignées affleurantes en acier ne dépassent pas, donc rien n’accroche quand on se déplace dans l’atelier. Sa structure en acier supporte jusqu’à 400 kg, et les 7 tiroirs s’ouvrent à 100 % sur roulements à billes avec fermeture centralisée. Un panneau perforé sur le côté accueille les outils d’usage courant.',
    specs: [
      'Dimensions : 785 × 460 × 957 mm · Poids : 50 kg · Structure : acier · Coloris rouge et noir',
      'Charge maximale : 400 kg · Poignées affleurantes en acier · Fermeture centralisée des tiroirs',
      '7 tiroirs sur roulements à billes à ouverture à 100 % : petits tiroirs 525 × 400 × 64 mm (charge maxi 25 kg) et grands tiroirs 525 × 400 × 143 mm (charge maxi 40 kg)',
      'Panneau porte-outils perforé sur le côté',
      '4 roues : 2 fixes, 2 pivotantes avec frein',
      'Garantie : 3 ans',
    ],
    documents: [
      {
        label: 'Fiche produit DRAKKAR 72530 (PDF)',
        url: '/assets/aistudio/72530_-_Fiche_produit_99ec775d.pdf',
      },
    ],
    compatibility: 'Atelier mécanique, garage auto/moto/PL & poste de travail intensif (charge maxi 400 kg)',
    warranty: '3 ans',
    weightKg: 50,
    weightNote: 'Poids fiche',
    shippingNote: 'Transporteur sur palette avec hayon, sur devis selon la ville',
    featured: true,
  },
  {
    id: 'drakkar-servante-7-tiroirs-176-outils-83904',
    sku: 'Réf. 83904',
    name: 'Servante d’atelier DRAKKAR 7 tiroirs · 176 outils (4 modules carbone)',
    brand: 'DRAKKAR',
    productType: 'Servante d’atelier équipée',
    domain: 'Rangement & servantes',
    price: 989,
    inStock: true,
    stockLabel: 'En stock · Livraison sur devis',
    image: '/assets/aistudio/094cf1601a283a46bf377959002a_023eb704.jpg',
    images: [
      '/assets/aistudio/094cf1601a283a46bf377959002a_023eb704.jpg',
      '/assets/aistudio/bk_A1Liu53122Md5uRztwaK-1-max_8415acb5.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Servante Drakkar rouge et noir (charge maxi 400 kg, poignées affleurantes, ouverture 100 %) livrée prête à l’emploi avec 176 outils rangés dans 4 modules en mousse finition carbone : douilles/cliquets, clés mixtes & à cliquet, pinces/frappe, tournevis & clés mâles.',
    longDesc:
      'C’est la servante Drakkar rouge et noir, livrée prête à l’emploi avec 176 outils rangés dans 4 modules en mousse finition carbone, chaque outil à son emplacement. L’équipement couvre l’essentiel de la mécanique : douilles, clés, tournevis, pinces et frappe. La servante dispose d’une structure en acier de 400 kg de charge maximale, de 7 tiroirs à ouverture à 100 % sur roulements à billes, d’une fermeture centralisée, d’un panneau porte-outils perforé latéral et de poignées affleurantes en acier.',
    specs: [
      'Dimensions : 785 × 460 × 957 mm · Structure en acier, charge maximale : 400 kg',
      '7 tiroirs sur roulements à billes (ouverture 100 %) : petits tiroirs 525 × 400 × 64 mm (25 kg max) · grands tiroirs 525 × 400 × 143 mm (40 kg max)',
      'Fermeture centralisée des tiroirs · Poignées affleurantes en acier · Panneau porte-outils perforé sur le côté',
      '4 roues : 2 fixes, 2 pivotantes avec frein · Coloris rouge et noir avec visuel viking',
      '176 outils DRAKKAR inclus dans 4 modules en mousse finition carbone · Outillage garanti à vie',
      'Garantie : Servante 3 ans · Outillage garanti à vie',
    ],
    moduleDetails: [
      {
        title: 'Module douilles et cliquets',
        items: [
          'Douilles 1/2" et 1/4" en 6 pans · Douilles longues 1/2" et 1/4" · Douilles Torx femelles (E)',
          'Douilles-embouts : Torx, 6 pans, Phillips (PH), Pozidriv (PZ) et plats',
          '2 cliquets à manche bi-matière · Rallonges, cardan, poignée coulissante en T et tournevis porte-douilles',
        ],
      },
      {
        title: 'Module clés',
        items: ['Clés mixtes', 'Clés mixtes à cliquet'],
      },
      {
        title: 'Module pinces et frappe',
        items: [
          'Pince universelle, pince coupante diagonale, pince à becs longs et pince multiprise',
          'Pince étau · Pinces à circlips · Marteau de mécanicien · Massette',
          'Mètre ruban 3 m · Cutter avec lames de rechange',
        ],
      },
      {
        title: 'Module tournevis et clés mâles',
        items: [
          'Tournevis plats et cruciformes, en plusieurs longueurs · Tournevis porte-embouts',
          'Jeu de clés Allen · Jeu de clés Torx',
        ],
      },
    ],
    documents: [
      {
        label: 'Fiche produit Servante DRAKKAR 72530 (PDF)',
        url: '/assets/aistudio/72530_-_Fiche_produit_99ec775d.pdf',
      },
    ],
    compatibility: 'Atelier mécanique automobile, maintenance utilitaires/PL & équipement complet prêt à l’emploi',
    warranty: 'Servante 3 ans / Outillage garanti à vie',
    weightKg: 70,
    weightNote: 'Poids estimé',
    shippingNote: 'Transporteur sur palette avec hayon, sur devis selon la ville',
    featured: true,
  },
  {
    id: 'drakkar-servante-7-tiroirs-72525',
    sku: 'Réf. 72525',
    name: 'Servante d’atelier DRAKKAR 7 tiroirs · Anti-basculement (vide)',
    brand: 'DRAKKAR',
    productType: 'Servante d’atelier',
    domain: 'Rangement & servantes',
    price: 659,
    inStock: true,
    stockLabel: 'En stock · Livraison sur devis',
    image: '/assets/aistudio/S01572525_1_MAJSODISE_7c6788ad.jpg',
    images: [
      '/assets/aistudio/S01572525_1_MAJSODISE_7c6788ad.jpg',
      '/assets/aistudio/S01572525_2_MAJSODISE_9aef415d.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Servante robuste et sécurisée en rouge et noir à système anti-basculement (un seul tiroir ouvert à la fois), ouverture 100 % sur roulements à billes, charge maxi 300 kg, poignées aluminium et plateau ABS.',
    longDesc:
      'Une servante robuste et sécurisée en rouge et noir, avec des tiroirs qui s’ouvrent à 100 % sur roulements à billes. Son système anti-basculement ne laisse ouvrir qu’un tiroir à la fois, garantissant une stabilité totale même chargée. Le plateau ABS garde les tournevis et petites pièces à portée de main, tandis que les flancs perforés accueillent les crochets porte-outils.',
    specs: [
      'Dimensions : 725 × 465 × 930 mm (roues comprises) · Poids : 50 kg · Coloris rouge et noir',
      'Matériaux : acier, PVC et aluminium · Charge maximale : 300 kg',
      '7 tiroirs (dim. intérieures 535 × 400 mm) sur roulements à billes, ouverture à 100 %',
      'Charge par tiroir : 15 kg pour les petits, 25 kg pour les grands',
      'Système anti-basculement (un seul tiroir ouvert à la fois) · Fermeture centralisée à clé',
      'Plateau ABS avec emplacements pour 5 tournevis et 3 compartiments pour petites pièces',
      'Poignées de tiroir en aluminium, poignée latérale en PVC & flancs perforés pour crochets porte-outils',
      '4 roues Ø 125 mm : 2 fixes et 2 pivotantes avec frein · Garantie : 3 ans',
    ],
    documents: [
      {
        label: 'Fiche produit DRAKKAR 72525 (PDF)',
        url: '/assets/aistudio/72525_fiche_produit_S01572525_MAJSODISE_eac7bc08.pdf',
      },
    ],
    compatibility: 'Atelier mécanique sécurisé avec système anti-basculement (charge maxi 300 kg)',
    warranty: '3 ans',
    weightKg: 50,
    weightNote: 'Poids fiche',
    shippingNote: 'Transporteur sur palette avec hayon, sur devis selon la ville',
    featured: true,
  },
  {
    id: 'drakkar-servante-7-tiroirs-205-outils-83905',
    sku: 'Réf. 83905',
    name: 'Servante d’atelier DRAKKAR 7 tiroirs · Anti-basculement · 205 outils',
    brand: 'DRAKKAR',
    productType: 'Servante d’atelier équipée',
    domain: 'Rangement & servantes',
    price: 1639,
    inStock: true,
    stockLabel: 'En stock · Livraison sur devis',
    image: '/assets/aistudio/S01572525_1_MAJSODISE_7c6788ad.jpg',
    images: [
      '/assets/aistudio/S01572525_1_MAJSODISE_7c6788ad.jpg',
      '/assets/aistudio/S01572525_2_MAJSODISE_9aef415d.jpg',
      '/assets/aistudio/IMG_20261129_144820_109a675f.jpg',
      '/assets/aistudio/IMG_20261129_144743_c76416f6.jpg',
      '/assets/aistudio/IMG_20261129_144705_321af89a.jpg',
      '/assets/aistudio/IMG_20261129_144550_68c9e437.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Servante Drakkar à système anti-basculement livrée prête à l’emploi avec 205 outils en modules mousse : douilles 1/4" & 1/2", grandes clés mixtes & à pipe, tournevis, frappe, pinces, circlips et riveteuse.',
    longDesc:
      'La servante Drakkar à système anti-basculement, livrée prête à l’emploi avec 205 outils rangés dans des modules en mousse, chaque outil à son emplacement. L’équipement complet couvre toute la mécanique (douilles 1/4" et 1/2", clés mixtes jusqu’aux grandes tailles, clés à pipe débouchées, tournevis, pinces, circlips, riveteuse et frappe) pour équiper un poste de travail en une seule fois.',
    specs: [
      'Dimensions : 725 × 465 × 930 mm (roues comprises) · Structure en acier, charge maximale : 300 kg',
      '7 tiroirs de 535 × 400 mm intérieur sur roulements à billes, ouverture à 100 % (15 kg petits, 25 kg grands)',
      'Système anti-basculement (un seul tiroir ouvert à la fois) & fermeture centralisée à clé',
      'Plateau ABS (5 tournevis + 3 compartiments petites pièces) · Poignées alu + latérale PVC · Flancs perforés',
      '4 roues Ø 125 mm : 2 fixes et 2 pivotantes avec frein',
      '205 outils DRAKKAR inclus dans des modules en mousse · Outillage garanti à vie',
      'Garantie : Servante 3 ans · Outillage garanti à vie',
    ],
    moduleDetails: [
      {
        title: 'Modules douilles et cliquets',
        items: [
          'Douilles 1/2" en 6 pans avec cliquet 1/2" à manche bi-matière · Douilles longues 1/2"',
          'Rallonges, cardan et poignée coulissante en T',
          'Douilles 1/4" et douilles-embouts (Torx, 6 pans, cruciformes et plats) avec cliquet 1/4"',
          'Tournevis porte-douilles et accessoires 1/4" · Jeux de clés Allen et Torx',
        ],
      },
      {
        title: 'Modules clés',
        items: [
          'Grandes clés mixtes · Clés mixtes dans les tailles courantes',
          'Clés à pipe débouchées',
        ],
      },
      {
        title: 'Modules tournevis et frappe',
        items: [
          'Tournevis plats et cruciformes à manche bi-matière · Tournevis Torx',
          'Chasse-goupilles et pointeaux · 2 burins',
          'Marteau de mécanicien manche bois · Maillet à embouts manche bois',
        ],
      },
      {
        title: 'Modules pinces',
        items: [
          '4 pinces à circlips (intérieurs et extérieurs) · Pince universelle · Pince coupante diagonale',
          '2 pinces à becs · Pince multiprise · Pince à riveter · Mètre ruban',
        ],
      },
    ],
    documents: [
      {
        label: 'Fiche produit Servante DRAKKAR 72525 (PDF)',
        url: '/assets/aistudio/72525_fiche_produit_S01572525_MAJSODISE_eac7bc08.pdf',
      },
    ],
    compatibility: 'Poste de travail complet mécanique auto, PL, agricole & maintenance industrielle',
    warranty: 'Servante 3 ans / Outillage garanti à vie',
    weightKg: 80,
    weightNote: 'Poids estimé',
    shippingNote: 'Transporteur sur palette avec hayon, sur devis selon la ville',
    featured: true,
  },
  {
    id: 'drakkar-servante-8-tiroirs-72534',
    sku: 'Réf. 72534',
    name: 'Servante d’atelier DRAKKAR Équipement 8 tiroirs (vide)',
    brand: 'DRAKKAR',
    productType: 'Servante d’atelier',
    domain: 'Rangement & servantes',
    price: 459,
    inStock: true,
    stockLabel: 'En stock · Livraison sur devis',
    image: '/assets/aistudio/25125_87cbc2fb.jpg',
    images: ['/assets/aistudio/25125_87cbc2fb.jpg'],
    imageFit: 'contain',
    shortDesc:
      'Servante grande capacité en rouge et noir à 8 tiroirs (ouverture 100 %, charge maxi 250 kg), poignées aluminium sur toute la largeur, fermeture centralisée, plateau ABS et flanc perforé.',
    longDesc:
      'Une servante grande capacité en rouge et noir, avec 8 tiroirs pour ranger tout l’outillage de l’atelier. Les tiroirs s’ouvrent à 100 % et leurs poignées en aluminium sur toute la largeur se saisissent facilement, même avec des gants. Le plateau en ABS garde tournevis et aérosols à portée de main, sa poignée ergonomique intégrée permet de déplacer la servante sans effort, et le flanc perforé accueille des crochets porte-outils.',
    specs: [
      'Dimensions : 770 × 465 × 970 mm · Coloris rouge et noir · Charge maximale : 250 kg',
      '8 tiroirs (dim. intérieures 534 × 395 mm) à ouverture à 100 %',
      'Charge par tiroir : 15 kg pour les petits, 25 kg pour les grands',
      'Poignées de tiroir en aluminium sur toute la largeur · Fermeture centralisée à clé',
      'Plateau en ABS avec emplacements pour 6 tournevis et 2 aérosols · Poignée ergonomique intégrée au plateau',
      'Flanc perforé pour crochets porte-outils · 4 roues Ø 125 mm : 2 fixes et 2 pivotantes avec frein',
      'Garantie : 3 ans',
    ],
    compatibility: 'Rangement grande capacité 8 tiroirs pour atelier automobile, garage & maintenance',
    warranty: '3 ans',
    weightKg: 55,
    weightNote: 'Poids estimé',
    shippingNote: 'Transporteur sur palette avec hayon, sur devis selon la ville',
    featured: true,
  },
  {
    id: 'drakkar-servante-8-tiroirs-176-outils-83964',
    sku: 'Réf. 83964',
    name: 'Servante d’atelier DRAKKAR Équipement 8 tiroirs · 176 outils',
    brand: 'DRAKKAR',
    productType: 'Servante d’atelier équipée',
    domain: 'Rangement & servantes',
    price: 909,
    inStock: true,
    stockLabel: 'En stock · Livraison sur devis',
    image: '/assets/aistudio/25125_87cbc2fb.jpg',
    images: [
      '/assets/aistudio/25125_87cbc2fb.jpg',
      '/assets/aistudio/bk_A1Liu53122Md5uRztwaK-1-max_8415acb5.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Servante Drakkar Équipement grande capacité à 8 tiroirs livrée prête à l’emploi avec 176 outils en 4 modules mousse finition carbone (douilles, clés, tournevis, pinces, frappe) et tiroirs disponibles pour votre outillage complémentaire.',
    longDesc:
      'La servante Drakkar Équipement 8 tiroirs, livrée prête à l’emploi avec 176 outils rangés dans 4 modules en mousse finition carbone, chaque outil à son emplacement. L’équipement couvre l’essentiel de la mécanique (douilles, clés, tournevis, pinces et frappe), tandis que les tiroirs restants laissent de la place pour compléter avec votre propre outillage.',
    specs: [
      'Dimensions : 770 × 465 × 970 mm · Charge maximale : 250 kg · Coloris rouge et noir',
      '8 tiroirs (dim. intérieures 534 × 395 mm) à ouverture à 100 % : 15 kg pour les petits, 25 kg pour les grands',
      'Poignées en aluminium sur toute la largeur · Fermeture centralisée à clé',
      'Plateau en ABS (6 tournevis + 2 aérosols) avec poignée ergonomique intégrée · Flanc perforé pour crochets',
      '4 roues Ø 125 mm : 2 fixes et 2 pivotantes avec frein',
      '176 outils DRAKKAR inclus dans 4 modules en mousse finition carbone · Outillage garanti à vie',
      'Garantie : Servante 3 ans · Outillage garanti à vie',
    ],
    moduleDetails: [
      {
        title: 'Module douilles et cliquets',
        items: [
          'Douilles 1/2" et 1/4" en 6 pans · Douilles longues 1/2" et 1/4" · Douilles Torx femelles (E)',
          'Douilles-embouts Torx, 6 pans, Phillips (PH), Pozidriv (PZ) et plats',
          '2 cliquets à manche bi-matière · Rallonges, cardan, poignée coulissante en T et tournevis porte-douilles',
        ],
      },
      {
        title: 'Module clés',
        items: ['Clés mixtes', 'Clés mixtes à cliquet'],
      },
      {
        title: 'Module pinces et frappe',
        items: [
          'Pince universelle, pince coupante diagonale, pince à becs longs et pince multiprise',
          'Pince étau · Pinces à circlips · Marteau de mécanicien et massette',
          'Mètre ruban 3 m · Cutter avec lames de rechange',
        ],
      },
      {
        title: 'Module tournevis et clés mâles',
        items: [
          'Tournevis plats et cruciformes, en plusieurs longueurs · Tournevis porte-embouts',
          'Jeux de clés Allen et Torx',
        ],
      },
    ],
    compatibility: 'Atelier mécanique évolutif : 4 modules inclus + tiroirs libres pour outillage complémentaire',
    warranty: 'Servante 3 ans / Outillage garanti à vie',
    weightKg: 70,
    weightNote: 'Poids estimé',
    shippingNote: 'Transporteur sur palette avec hayon, sur devis selon la ville',
    featured: true,
  },
  {
    id: 'tayg-caisse-stockage-transport-personnalisable',
    sku: 'Réf. 72702 / 72703 / 72704',
    name: 'Caisse de stockage et transport TAYG (Personnalisable)',
    brand: 'TAYG',
    productType: 'Caisse de stockage',
    domain: 'Rangement & servantes',
    price: 64.9,
    inStock: true,
    stockLabel: 'Personnalisable · 3 volumes',
    image: '/assets/aistudio/S01572702_MAJSODISE-1741388833_d20d1827.jpg',
    images: [
      '/assets/aistudio/S01572702_MAJSODISE-1741388833_d20d1827.jpg',
      '/assets/aistudio/S01572703_MAJSODISE-3135487084_0f9ee53a.jpg',
      '/assets/aistudio/OOOS01572704_01_842d-4226399794_f9ad6d7e.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Caisse robuste avec couvercle articulé en deux volets intégré (format 600 × 400 mm), empilable, porte-étiquette, poignées de préhension et plastique qualité alimentaire. Disponible en 39 L, 58 L et 75 L.',
    longDesc:
      'Une caisse robuste avec couvercle intégré, pour stocker et transporter pièces, outillage et consommables. Son couvercle articulé en deux volets reste solidaire de la caisse, il ne se perd jamais. Les caisses s’empilent une fois fermées, et le porte-étiquette permet de repérer le contenu d’un coup d’œil. Fabriquée en plastique de qualité alimentaire, elle est aussi utilisable pour l’alimentaire ou la pharmacie. Idéale pour les transferts entre dépôts ou les livraisons client.',
    specs: [
      'Format standard : 600 × 400 mm (hauteurs au choix : 240 mm / 340 mm / 440 mm)',
      '3 volumes disponibles : 39 L (Réf. 72702 · 64,90 €) · 58 L (Réf. 72703 · 76,90 €) · 75 L (Réf. 72704 · 89,90 €)',
      'Couvercle articulé en deux volets, intégré et solidaire de la caisse',
      'Empilable une fois fermée · Porte-étiquette · Poignées de préhension',
      'Plastique de qualité alimentaire · Coloris bleu',
    ],
    compatibility: 'Atelier, utilitaire, transferts entre dépôts, livraisons client, alimentaire & pharmacie',
    warranty: '2 ans',
    weightKg: 2.5,
    weightNote: 'Poids estimé',
    shippingRelayPrice: 6.71,
    shippingHomePrice: 16.34,
    featured: true,
    versionOptionLabel: 'Choisissez le modèle (capacité) :',
    versionOptions: [
      { id: '39-l', label: '39 L · 64,90 €', sublabel: '600 × 400 × 240 mm · Réf. 72702' },
      { id: '58-l', label: '58 L · 76,90 €', sublabel: '600 × 400 × 340 mm · Réf. 72703' },
      { id: '75-l', label: '75 L · 89,90 €', sublabel: '600 × 400 × 440 mm · Réf. 72704' },
    ],
    variants: [
      {
        id: '39-l',
        sku: 'Réf. 72702',
        versionId: '39-l',
        versionLabel: '39 L (600 × 400 × 240 mm)',
        price: 64.9,
        weightKg: 2.5,
        warranty: '2 ans',
        image: '/assets/aistudio/S01572702_MAJSODISE-1741388833_d20d1827.jpg',
        images: [
          '/assets/aistudio/S01572702_MAJSODISE-1741388833_d20d1827.jpg',
          '/assets/aistudio/S01572703_MAJSODISE-3135487084_0f9ee53a.jpg',
          '/assets/aistudio/OOOS01572704_01_842d-4226399794_f9ad6d7e.jpg',
        ],
        summary:
          'Caisse TAYG 39 L (600 × 400 × 240 mm, Réf. 72702) : couvercle articulé en deux volets solidaire, empilable, porte-étiquette et plastique qualité alimentaire.',
      },
      {
        id: '58-l',
        sku: 'Réf. 72703',
        versionId: '58-l',
        versionLabel: '58 L (600 × 400 × 340 mm)',
        price: 76.9,
        weightKg: 3.5,
        warranty: '2 ans',
        image: '/assets/aistudio/S01572703_MAJSODISE-3135487084_0f9ee53a.jpg',
        images: [
          '/assets/aistudio/S01572703_MAJSODISE-3135487084_0f9ee53a.jpg',
          '/assets/aistudio/S01572702_MAJSODISE-1741388833_d20d1827.jpg',
          '/assets/aistudio/OOOS01572704_01_842d-4226399794_f9ad6d7e.jpg',
        ],
        summary:
          'Caisse TAYG 58 L (600 × 400 × 340 mm, Réf. 72703) : format intermédiaire haute contenance avec couvercle articulé deux volets solidaire, empilable et porte-étiquette.',
      },
      {
        id: '75-l',
        sku: 'Réf. 72704',
        versionId: '75-l',
        versionLabel: '75 L (600 × 400 × 440 mm)',
        price: 89.9,
        weightKg: 4,
        warranty: '2 ans',
        image: '/assets/aistudio/OOOS01572704_01_842d-4226399794_f9ad6d7e.jpg',
        images: [
          '/assets/aistudio/OOOS01572704_01_842d-4226399794_f9ad6d7e.jpg',
          '/assets/aistudio/S01572702_MAJSODISE-1741388833_d20d1827.jpg',
          '/assets/aistudio/S01572703_MAJSODISE-3135487084_0f9ee53a.jpg',
        ],
        summary:
          'Caisse TAYG grand volume 75 L (600 × 400 × 440 mm, Réf. 72704) : capacité maximale pour pièces volumineuses, outillage et transferts entre dépôts.',
      },
    ],
  },
  {
    id: 'drakkar-tapis-anti-fatigue-6-dalles-52666',
    sku: 'Réf. 52666',
    name: 'Tapis anti-fatigue DRAKKAR · 6 dalles emboîtables',
    brand: 'DRAKKAR',
    productType: 'Tapis anti-fatigue',
    domain: 'Rangement & servantes',
    price: 80.9,
    inStock: true,
    stockLabel: 'En stock · Disponible',
    image: '/assets/aistudio/OIP-1257381958_c10ce79d.jpg',
    imageFit: 'contain',
    shortDesc:
      'Lot de 6 dalles emboîtables en mousse EVA haute densité (650 × 650 × 10 mm) avec bandes de finition rouges : absorbe les chocs, isole du froid, résiste à l’eau et soulage jambes et dos devant l’établi ou la servante.',
    longDesc:
      'Un tapis anti-fatigue en dalles EVA haute densité, pour soulager les jambes et le dos quand on travaille longtemps debout à l’établi ou devant la servante. Il absorbe les chocs, protège aussi les outils qui tombent et isole du froid du sol. Les dalles s’emboîtent comme un puzzle pour couvrir la surface voulue, et les bandes de finition rouges donnent des bords nets et propres. Il résiste à l’eau, se nettoie d’un coup d’éponge et s’utilise en intérieur comme en extérieur.',
    specs: [
      'Lot de 6 dalles emboîtables · Dimensions par dalle : 650 × 650 mm, épaisseur 10 mm',
      'Matière : mousse EVA haute densité · Coloris gris et rouge · Bandes de finition fournies',
      'Absorbe les chocs, protège les outils en cas de chute, isole du froid du sol et limite la fatigue',
      'Résiste à l’eau, facile à nettoyer · Utilisation intérieure et extérieure',
      'Poids : 1,83 kg · Garantie : 3 ans',
    ],
    compatibility: 'Devant établi, servante d’atelier, garage & poste de travail intérieur ou extérieur',
    warranty: '3 ans',
    weightKg: 1.83,
    weightNote: 'Poids fiche',
    shippingRelayPrice: 6.71,
    shippingHomePrice: 16.34,
    featured: true,
  },
  {
    id: 'diable-180kg-roues-increvables-09462',
    sku: 'Réf. 09462',
    name: 'Diable DRAKKAR 180 kg · Roues increvables Ø 250 mm',
    brand: 'DRAKKAR',
    productType: 'Diable de manutention',
    domain: 'Rangement & servantes',
    price: 93.9,
    inStock: true,
    stockLabel: 'En stock · Disponible',
    image: '/assets/aistudio/66b081dbe8419b4e14daee170d5b46fea040230a_041f4e18.jpg',
    images: [
      '/assets/aistudio/66b081dbe8419b4e14daee170d5b46fea040230a_041f4e18.jpg',
      '/assets/aistudio/7881b1493b056d083da636d4ccd837ad1966c578_37e76376.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Diable robuste en acier tubulaire rouge (charge maxi 180 kg, poids 8 kg) équipé de roues increvables Ø 250 mm, d’une pelle 260 × 250 mm et de 2 poignées ergonomiques gainées.',
    longDesc:
      'Un diable robuste pour déplacer facilement les charges lourdes jusqu’à 180 kg : cartons, matériaux, électroménager ou meubles. Ses roues increvables de 250 mm passent partout sans jamais crever. Les deux poignées gainées offrent une prise en main confortable et sûre. Avec seulement 8 kg, il se manipule et se range sans effort. L’allié indispensable pour l’atelier, les livraisons ou un déménagement.',
    specs: [
      'Charge maximale : 180 kg · Poids : 8 kg',
      'Dimensions : hauteur 1 230 mm · Pelle de 260 × 250 mm',
      'Roues increvables de Ø 250 mm avec jantes en PVC',
      '2 poignées ergonomiques gainées · Structure en acier tubulaire, coloris rouge',
      'Garantie : 3 ans',
    ],
    compatibility: 'Atelier, manutention de colis/matériaux, livraisons, garage & déménagement',
    warranty: '3 ans',
    weightKg: 8,
    weightNote: 'Poids fiche',
    shippingRelayPrice: 13.36,
    shippingHomePrice: 24.99,
    featured: true,
  },
  {
    id: 'drakkar-chariot-manutention-250kg-09178',
    sku: 'Réf. 09178',
    name: 'Chariot de manutention DRAKKAR 250 kg · Plateau 900 × 600 mm',
    brand: 'DRAKKAR',
    productType: 'Chariot de manutention',
    domain: 'Rangement & servantes',
    price: 179,
    inStock: true,
    stockLabel: 'En stock · Disponible',
    image: '/assets/aistudio/chariot-manut-250kg-09178-sodise_aac4e3b8.webp',
    images: [
      '/assets/aistudio/chariot-manut-250kg-09178-sodise_aac4e3b8.webp',
      '/assets/aistudio/09178-dim_ae8233c9.jpg',
    ],
    imageFit: 'contain',
    shortDesc:
      'Chariot à plateau robuste en acier (charge max. 250 kg, plateau 900 × 600 mm) avec tapis antidérapant, pare-chocs périphérique, dossier repliable à plat et 4 roues pleines (2 pivotantes, 2 fixes).',
    longDesc:
      'Un chariot à plateau robuste pour déplacer cartons, pièces, outillage et marchandises jusqu’à 250 kg. Son grand plateau est recouvert d’un tapis antidérapant, la charge ne glisse pas et le plateau ne se raye pas. Le dossier se replie à plat, donc le chariot se range contre un mur ou dans un coffre. Ses 4 roues, dont 2 pivotantes, le rendent maniable même dans les espaces étroits.',
    specs: [
      'Charge maximale : 250 kg · Structure en acier',
      'Plateau de 900 × 600 mm avec tapis antidérapant et pare-chocs sur le pourtour',
      'Hauteur de la poignée : 870 mm · Dossier repliable à plat pour le rangement',
      '4 roues pleines : 2 pivotantes et 2 fixes',
      'Garantie : 3 ans',
    ],
    compatibility: 'Atelier, garage, entrepôt, coffre d’utilitaire, transport de pièces, outillage & marchandises',
    warranty: '3 ans',
    weightKg: 13,
    weightNote: 'Poids estimé',
    shippingRelayPrice: 20.96,
    shippingHomePrice: 31.49,
    featured: true,
  },
];

const DOC_CODE_LABELS: Record<string, string> = {
  F: 'Fiche produit',
  N: "Notice d'utilisation",
  D: 'Déclaration de conformité',
  S: 'Fiche de données de sécurité',
  A: 'Document technique',
};

const PACK_REF_ALIASES: Record<string, string> = {
  'Coffret 26 pcs': '71946',
};

export const extractProductRef = (sku: string): string =>
  sku.replace(/^Réf\.\s*/i, '').replace(/\s+/g, '');

export const extractPackRefs = (sku: string): string[] => {
  const cleaned = sku
    .replace(/^Pack\s*Réf\.\s*/i, '')
    .replace(/^Réf\.\s*/i, '');
  return cleaned
    .split('+')
    .map((part) => {
      const trimmed = part.trim();
      return PACK_REF_ALIASES[trimmed] || trimmed.replace(/\s+/g, '');
    })
    .filter(Boolean);
};

const buildSodiseDocsForRef = (refKey: string, prefixWithRef = false): ToolDocument[] => {
  const raw = SODISE_DOCS[refKey];
  if (!raw) return [];

  const entries = raw
    .split(',')
    .map((entry) => entry.trim().split(':'))
    .filter((parts): parts is [string, string] => parts.length === 2 && Boolean(parts[0]) && Boolean(parts[1]));

  const seenPerCode: Record<string, number> = {};

  return entries.map(([code, id]) => {
    const baseLabel = DOC_CODE_LABELS[code] || 'Document technique';
    const nextIdx = (seenPerCode[code] || 0) + 1;
    seenPerCode[code] = nextIdx;

    const numberedLabel =
      nextIdx > 1 ? `${baseLabel} ${nextIdx} (PDF)` : `${baseLabel} (PDF)`;
    const label = prefixWithRef ? `${refKey} – ${numberedLabel}` : numberedLabel;

    return {
      label,
      url: `${SODISE_DOC_BASE}${id}`,
    };
  });
};

const mergeDocumentsUnique = (
  existing: ToolDocument[] | undefined,
  incoming: ToolDocument[]
): ToolDocument[] | undefined => {
  const base = existing ? [...existing] : [];
  const seenUrls = new Set(base.map((doc) => doc.url));

  for (const doc of incoming) {
    if (!seenUrls.has(doc.url)) {
      seenUrls.add(doc.url);
      base.push(doc);
    }
  }

  return base.length > 0 ? base : undefined;
};

const enrichWithSodiseImage = (product: ToolProduct): ToolProduct => {
  const hasExistingImage =
    Boolean(product.image) || Boolean(product.images && product.images.length > 0);
  if (hasExistingImage) return product;

  const refKey = extractProductRef(product.sku);
  const sodiseHash = SODISE_IMAGES[refKey];
  if (!sodiseHash) return product;

  const imageUrl = `${SODISE_IMG_BASE}${sodiseHash}.jpg`;
  return {
    ...product,
    image: imageUrl,
    images: [imageUrl],
    imageFit: 'contain',
  };
};

const enrichWithSodiseDocuments = (product: ToolProduct): ToolProduct => {
  let addedDocs: ToolDocument[] = [];

  if (product.isPack) {
    const refs = extractPackRefs(product.sku);
    const usePrefix = /^Pack/i.test(product.sku) || refs.length > 1;
    addedDocs = refs.flatMap((refKey) => buildSodiseDocsForRef(refKey, usePrefix));
  } else {
    const refKey = extractProductRef(product.sku);
    addedDocs = buildSodiseDocsForRef(refKey, false);
  }

  if (addedDocs.length === 0) return product;

  const mergedDocs = mergeDocumentsUnique(product.documents, addedDocs);
  return mergedDocs
    ? {
        ...product,
        documents: mergedDocs,
      }
    : product;
};

export const TOOLS_CATALOG: ToolProduct[] = [
  ...FEATURED_CURATED_TOOLS,
  ...PDF_NOEL_PACKS,
  ...PDF_EXTRA_CATALOG,
]
  .map(enrichWithSodiseImage)
  .map(enrichWithSodiseDocuments);

const NOEL_PACK_IDS = new Set(PDF_NOEL_PACKS.map((p) => p.id));

export const NOEL_PACKS_CATALOG: ToolProduct[] = TOOLS_CATALOG.filter((p) =>
  NOEL_PACK_IDS.has(p.id)
);

const SINGLE_PRODUCT_BY_REF = new Map<string, ToolProduct>();
for (const item of TOOLS_CATALOG) {
  if (!item.isPack) {
    SINGLE_PRODUCT_BY_REF.set(extractProductRef(item.sku), item);
  }
}

export interface PackComponentVisualItem {
  ref: string;
  name: string;
  image: string;
}

export const getPackComponentItems = (pack: ToolProduct): PackComponentVisualItem[] => {
  const refs = extractPackRefs(pack.sku);
  const resolved: PackComponentVisualItem[] = [];

  for (const ref of refs) {
    const catalogItem = SINGLE_PRODUCT_BY_REF.get(ref);
    const sodiseHash = SODISE_IMAGES[ref];
    const sodiseUrl = sodiseHash ? `${SODISE_IMG_BASE}${sodiseHash}.jpg` : '';
    const isNightGarage =
      pack.id === 'pack-night-garage-essentiel-wam' ||
      pack.id === 'pack-night-garage-wam' ||
      pack.id === 'pack-night-garage-ultime-wam';
    const image = isNightGarage
      ? sodiseUrl || catalogItem?.image || ''
      : catalogItem?.image || sodiseUrl;

    if (image) {
      resolved.push({
        ref,
        name: catalogItem?.name || `Réf. ${ref}`,
        image,
      });
    }
  }

  if (resolved.length === 0 && pack.image) {
    resolved.push({
      ref: extractProductRef(pack.sku),
      name: pack.name,
      image: pack.image,
    });
  }

  return resolved;
};

