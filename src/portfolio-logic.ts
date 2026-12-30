import type {
  CareerYearMonths,
  ImpactComparison,
  PortfolioCatalogItem,
  SkillGroupItem,
  SkillMatrixRow,
} from './portfolio-data';

export type ImpactSortKey = 'reduction' | 'after' | 'before';
export type CatalogSortKey = 'name' | 'org' | 'category' | 'period' | 'numericMetric';

export function sumSkillGroup(groups: SkillGroupItem[]): number {
  return groups.reduce((acc, g) => acc + g.count, 0);
}

export function validateSkillInventory(groups: SkillGroupItem[]): boolean {
  return groups.every((g) => g.items.length === g.count);
}

export function computeProvisioningReductionPct(manualMinutes: number, portalMinutes: number): number {
  if (manualMinutes <= 0) return 0;
  return Number((((manualMinutes - portalMinutes) / manualMinutes) * 100).toFixed(1));
}

export function sortImpactComparisons(
  items: ImpactComparison[],
  sortBy: ImpactSortKey
): ImpactComparison[] {
  const copy = [...items];
  copy.sort((a, b) => {
    if (sortBy === 'reduction') return (b.beforePct - b.afterPct) - (a.beforePct - a.afterPct);
    if (sortBy === 'after') return a.afterPct - b.afterPct;
    return b.beforePct - a.beforePct || a.label.localeCompare(b.label);
  });
  return copy;
}

export function sumCareerMonthsByCompany(years: CareerYearMonths[]): {
  nativebyte: number;
  hybrowlabs: number;
  neolotex: number;
  total: number;
} {
  return years.reduce(
    (acc, y) => {
      acc.nativebyte += y.nativebyte;
      acc.hybrowlabs += y.hybrowlabs;
      acc.neolotex += y.neolotex;
      acc.total += y.nativebyte + y.hybrowlabs + y.neolotex;
      return acc;
    },
    { nativebyte: 0, hybrowlabs: 0, neolotex: 0, total: 0 }
  );
}

export function countShippedCells(rows: SkillMatrixRow[], minLevel: number): {
  matching: number;
  total: number;
} {
  let matching = 0;
  let total = 0;
  for (const row of rows) {
    for (const lvl of row.levels) {
      total += 1;
      if (lvl >= minLevel) matching += 1;
    }
  }
  return { matching, total };
}

export function filterAndSortCatalog(
  items: PortfolioCatalogItem[],
  opts: {
    query: string;
    category: string;
    sortCol: CatalogSortKey;
    sortDir: 'asc' | 'desc';
  }
): PortfolioCatalogItem[] {
  const q = opts.query.trim().toLowerCase();
  return items
    .filter((item) => opts.category === 'All' || item.category === opts.category)
    .filter((item) => {
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.org.toLowerCase().includes(q) ||
        item.stack.toLowerCase().includes(q) ||
        item.impact.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const av = a[opts.sortCol];
      const bv = b[opts.sortCol];
      const cmp =
        typeof av === 'string' && typeof bv === 'string'
          ? av.localeCompare(bv)
          : Number(av) - Number(bv);
      return opts.sortDir === 'asc' ? cmp : -cmp;
    });
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function buildCatalogCsv(items: PortfolioCatalogItem[]): string {
  const header = ['Project', 'Organisation', 'Category', 'Period', 'Tech Stack', 'Key Outcome', 'URL'];
  const rows = items.map((item) => [
    escapeCsvCell(item.name),
    escapeCsvCell(item.org),
    escapeCsvCell(item.category),
    escapeCsvCell(item.period),
    escapeCsvCell(item.stack),
    escapeCsvCell(item.impact),
    escapeCsvCell(item.url || ''),
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function scaleLinear(d0: number, d1: number, r0: number, r1: number): (v: number) => number {
  const span = d1 - d0 || 1;
  return (v: number) => r0 + ((v - d0) / span) * (r1 - r0);
}
