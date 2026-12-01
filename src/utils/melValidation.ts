/**
 * Référentiel officiel des 95 communes et codes postaux de la
 * Métropole Européenne de Lille (MEL).
 */

export const MEL_POSTAL_CODES = new Set<string>([
  '59000',
  '59100',
  '59110',
  '59112',
  '59113',
  '59115',
  '59116',
  '59117',
  '59118',
  '59120',
  '59126',
  '59130',
  '59134',
  '59136',
  '59139',
  '59150',
  '59152',
  '59155',
  '59160',
  '59166',
  '59170',
  '59175',
  '59184',
  '59185',
  '59193',
  '59200',
  '59211',
  '59221',
  '59223',
  '59236',
  '59237',
  '59249',
  '59250',
  '59251',
  '59260',
  '59262',
  '59263',
  '59272',
  '59273',
  '59274',
  '59280',
  '59290',
  '59320',
  '59350',
  '59370',
  '59390',
  '59420',
  '59480',
  '59491',
  '59493',
  '59496',
  '59510',
  '59520',
  '59560',
  '59650',
  '59700',
  '59777',
  '59780',
  '59790',
  '59800',
  '59810',
  '59830',
  '59840',
  '59890',
  '59910',
  '59930',
  '59960',
]);

export const MEL_COMMUNES_NORMALIZED: string[] = [
  'allennes les marais',
  'annappes',
  'annoeullin',
  'anstaing',
  'armentieres',
  'ascq',
  'aubers',
  'baisieux',
  'la bassee',
  'bauvin',
  'beaucamps ligny',
  'bois blancs',
  'bois grenier',
  'bondues',
  'bousbecque',
  'bouvines',
  'capinghem',
  'carnin',
  'la chapelle d armentieres',
  'chereng',
  'comines',
  'croix',
  'deulemont',
  'don',
  'emmerin',
  'englos',
  'ennetieres en weppes',
  'erquinghem le sec',
  'erquinghem lys',
  'escobecques',
  'euralille',
  'faches thumesnil',
  'flers lez lille',
  'forest sur marque',
  'fournes en weppes',
  'frelinghien',
  'fretin',
  'fromelles',
  'gruson',
  'hallennes lez haubourdin',
  'halluin',
  'hantay',
  'haubourdin',
  'hellemmes',
  'hellemmes lille',
  'hem',
  'herlies',
  'houplin ancoisne',
  'houplines',
  'illies',
  'lambersart',
  'lannoy',
  'leers',
  'lesquin',
  'lezennes',
  'lille',
  'linselles',
  'lomme',
  'lompret',
  'loos',
  'lys lez lannoy',
  'la madeleine',
  'le maisnil',
  'marcq en baroeul',
  'marquette lez lille',
  'marquillies',
  'mons en baroeul',
  'mouvaux',
  'neuville en ferrain',
  'noyelles les seclin',
  'perenchies',
  'peronne en melantois',
  'premesques',
  'provin',
  'quesnoy sur deule',
  'radinghem en weppes',
  'ronchin',
  'roncq',
  'roubaix',
  'sailly lez lannoy',
  'sainghin en melantois',
  'sainghin en weppes',
  'saint andre',
  'saint andre lez lille',
  'salome',
  'santes',
  'seclin',
  'sequedin',
  'templemars',
  'toufflers',
  'tourcoing',
  'tressin',
  'vendeville',
  'verlinghem',
  'vieux lille',
  'villeneuve d ascq',
  'wambrechies',
  'warneton',
  'wasquehal',
  'wattignies',
  'wattrelos',
  'wavrin',
  'wazemmes',
  'wervicq sud',
  'wicres',
  'willems',
];

export type MelValidationStatus = 'empty' | 'typing' | 'in_mel' | 'outside_mel';

export interface MelValidationResult {
  status: MelValidationStatus;
  message?: string;
}

export function normalizeCityText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function isExactOrSubCommune(cityNormalized: string): boolean {
  if (!cityNormalized) return false;
  return MEL_COMMUNES_NORMALIZED.some(
    (c) => cityNormalized === c || cityNormalized.startsWith(`${c} `)
  );
}

function isPossibleCommunePrefix(cityNormalized: string): boolean {
  if (!cityNormalized) return true;
  return MEL_COMMUNES_NORMALIZED.some(
    (c) => c.startsWith(cityNormalized) || cityNormalized.startsWith(`${c} `)
  );
}

export function checkMelLocation(rawInput: string): MelValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { status: 'empty' };
  }

  const normalized = normalizeCityText(trimmed);
  if (!normalized) {
    return { status: 'empty' };
  }

  // Extract 5-digit postal code if present
  const fullCpMatch = normalized.match(/\b\d{5}\b/);
  const partialDigitsMatch = normalized.match(/\b\d+\b/);
  const textWithoutDigits = normalized.replace(/\b\d+\b/g, '').replace(/\s+/g, ' ').trim();

  if (fullCpMatch) {
    const cp = fullCpMatch[0];
    if (!MEL_POSTAL_CODES.has(cp)) {
      return {
        status: 'outside_mel',
        message: `Impossible : le code postal ${cp} est hors Métropole Européenne de Lille (MEL).`,
      };
    }

    if (textWithoutDigits.length >= 3) {
      if (isExactOrSubCommune(textWithoutDigits)) {
        return { status: 'in_mel' };
      }
      if (!isPossibleCommunePrefix(textWithoutDigits)) {
        return {
          status: 'outside_mel',
          message: `Impossible : cette commune est hors Métropole Européenne de Lille (MEL).`,
        };
      }
      return { status: 'typing' };
    }

    return { status: 'in_mel' };
  }

  // User is typing digits (less than 5 digits)
  if (partialDigitsMatch && partialDigitsMatch[0].length >= 2) {
    const digits = partialDigitsMatch[0];
    if (!digits.startsWith('59')) {
      return {
        status: 'outside_mel',
        message: `Impossible : le département ${digits.slice(0, 2)} est hors Métropole Européenne de Lille (MEL).`,
      };
    }
    if (digits.length > 5) {
      return {
        status: 'outside_mel',
        message: 'Impossible : code postal invalide (hors MEL).',
      };
    }
    return { status: 'typing' };
  }

  // Pure text city name
  if (textWithoutDigits.length > 0) {
    if (isExactOrSubCommune(textWithoutDigits)) {
      return { status: 'in_mel' };
    }
    if (textWithoutDigits.length >= 3 && !isPossibleCommunePrefix(textWithoutDigits)) {
      return {
        status: 'outside_mel',
        message: `Impossible : « ${trimmed} » est hors Métropole Européenne de Lille (MEL).`,
      };
    }
    return { status: 'typing' };
  }

  return { status: 'typing' };
}
