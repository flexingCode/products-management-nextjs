import type { CatalogRow } from '../../domain/entities/catalog-row';

const HEADER = [
  'Id',
  'UpcDescription',
  'UpcCode',
  'CategoryCode',
  'SubCategoryCode',
  'DateAdded',
  'UpdatedDate',
  'AddedBy',
  'ModifiedBy',
] as const;

const COLUMN_COUNT = HEADER.length;
const COLUMNS_AFTER_DESCRIPTION = 7;

export function parseCatalogCsv(text: string): CatalogRow[] {
  const table = parseCsvTable(text.replace(/^\uFEFF/, ''));
  const header = table[0];
  if (!header || header.join('|') !== HEADER.join('|')) {
    throw new Error(
      `Unexpected catalog header: ${(header ?? []).join(',')}`,
    );
  }

  return table
    .slice(1)
    .filter((row) => row.some((cell) => cell.trim() !== ''))
    .map((row) => toCatalogRow(alignRow(row)));
}

function alignRow(row: string[]): string[] {
  if (row.length === COLUMN_COUNT) {
    return row;
  }
  if (row.length > COLUMN_COUNT) {
    const description = row
      .slice(1, row.length - COLUMNS_AFTER_DESCRIPTION)
      .join(',');
    return [row[0], description, ...row.slice(row.length - COLUMNS_AFTER_DESCRIPTION)];
  }
  throw new Error(`Catalog row has ${row.length} columns: ${row.join('|')}`);
}

function toCatalogRow(row: string[]): CatalogRow {
  const [
    idText,
    upcDescription,
    upcCode,
    categoryCode,
    subcategoryCode,
    dateAdded,
    updatedDate,
    addedBy,
    modifiedBy,
  ] = row.map((cell) => cell.trim());
  if (!/^\d+$/.test(idText)) {
    throw new Error(`Catalog id is not an integer: ${idText}`);
  }

  return {
    id: Number(idText),
    upcDescription,
    upcCode: parseUpcCode(upcCode, idText),
    categoryCode,
    subcategoryCode,
    dateAdded: parseCatalogDate(dateAdded, idText, 'DateAdded'),
    updatedDate: parseCatalogDate(updatedDate, idText, 'UpdatedDate'),
    addedBy,
    modifiedBy,
  };
}

export function parseUpcCode(value: string, id: string): string {
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) {
    return canonicalInteger(trimmed);
  }

  const scientific = parseScientificInteger(trimmed);
  if (scientific) {
    return scientific;
  }

  if (/^[0-9Oo]+$/.test(trimmed) && /[Oo]/.test(trimmed)) {
    return canonicalInteger(trimmed.replaceAll('O', '0').replaceAll('o', '0'));
  }

  throw new Error(`Product ${id} UPC cannot be stored as bigint: ${value}`);
}

function canonicalInteger(digits: string): string {
  return digits.replace(/^0+(?=\d)/, '');
}

function parseScientificInteger(value: string): string | null {
  const match = /^(\d+)(?:\.(\d+))?[eE]\+(\d+)$/.exec(value);
  if (!match) {
    return null;
  }
  const fraction = match[2] ?? '';
  const exponent = Number(match[3]);
  const shift = exponent - fraction.length;
  if (shift < 0) {
    return null;
  }
  return (BigInt(`${match[1]}${fraction}`) * 10n ** BigInt(shift)).toString();
}

export function parseCatalogDate(
  value: string,
  id: string,
  field: string,
): Date | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const iso = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})Z$/.exec(trimmed);
  if (iso) {
    return calendarDateOrNull(iso.slice(1).map(Number), id, field, trimmed);
  }

  const local = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(trimmed);
  if (local) {
    const day = Number(local[1]);
    const month = Number(local[2]);
    const year = Number(local[3]);
    const hour = Number(local[4]);
    const minute = Number(local[5]);
    return calendarDateOrNull(
      [year, month, day, hour, minute, 0],
      id,
      field,
      trimmed,
    );
  }

  throw new Error(`Product ${id} ${field} is not a supported date: ${value}`);
}

function calendarDateOrNull(
  parts: number[],
  id: string,
  field: string,
  raw: string,
): Date | null {
  const [year, month, day, hour, minute, second] = parts;
  if (
    month < 1 ||
    month > 12 ||
    hour > 23 ||
    minute > 59 ||
    second > 59 ||
    day < 1
  ) {
    throw new Error(`Product ${id} ${field} is not a supported date: ${raw}`);
  }
  const date = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  const valid =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date.getUTCHours() === hour &&
    date.getUTCMinutes() === minute &&
    date.getUTCSeconds() === second;
  return valid ? date : null;
}

function parseCsvTable(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
      continue;
    }
    if (char === ',') {
      row.push(cell);
      cell = '';
      continue;
    }
    if (char === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      continue;
    }
    if (char !== '\r') {
      cell += char;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}
