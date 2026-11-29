export interface AuthorPart {
  text: string;
  highlight: boolean;
}

/** Splits an author list so that every occurrence of `name` can be shown in bold. */
export function splitAuthors(authors: string, name: string): AuthorPart[] {
  const parts: AuthorPart[] = [];
  let rest = authors;
  while (rest.length > 0) {
    const index = rest.indexOf(name);
    if (index === -1) {
      parts.push({ text: rest, highlight: false });
      break;
    }
    if (index > 0) {
      parts.push({ text: rest.slice(0, index), highlight: false });
    }
    parts.push({ text: name, highlight: true });
    rest = rest.slice(index + name.length);
  }
  return parts;
}

export interface YearGroup<T> {
  year: number;
  items: T[];
}

/** Groups items by year, keeping the order in which the years first appear. */
export function groupByYear<T extends { year: number }>(
  items: T[],
): YearGroup<T>[] {
  const groups: YearGroup<T>[] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.year === item.year) {
      last.items.push(item);
    } else {
      groups.push({ year: item.year, items: [item] });
    }
  }
  return groups;
}

/** The link target of a publication: its own URL, else the DOI resolver. */
export function publicationHref(entry: {
  doi?: string;
  url?: string;
}): string | undefined {
  if (entry.url) {
    return entry.url;
  }
  if (entry.doi) {
    return `https://doi.org/${entry.doi}`;
  }
  return undefined;
}
