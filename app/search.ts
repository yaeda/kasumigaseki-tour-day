import type { Program } from "./types";

export type Filters = {
  query: string;
  agency: string;
  day: string;
  audience: string;
  registration: string;
  format: string;
};

export const EMPTY_FILTERS: Filters = {
  query: "",
  agency: "",
  day: "",
  audience: "",
  registration: "",
  format: "",
};

export function normalizeSearchText(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase("ja").replace(/\s+/g, "");
}

export function matchesProgram(program: Program, filters: Filters) {
  const queryTokens = filters.query
    .normalize("NFKC")
    .toLocaleLowerCase("ja")
    .split(/\s+/)
    .filter(Boolean);

  const searchable = normalizeSearchText(
    [
      program.title,
      program.description,
      program.agency,
      program.collaboration,
      program.venue,
      program.date,
      program.target,
      program.registration,
      program.contact,
      program.reference,
      program.notes,
      ...program.categories,
    ].join(" "),
  );

  return (
    queryTokens.every((token) =>
      searchable.includes(normalizeSearchText(token)),
    ) &&
    (!filters.agency || program.agency === filters.agency) &&
    (!filters.day || program.days.includes(filters.day)) &&
    (!filters.audience || program.audiences.includes(filters.audience)) &&
    (!filters.registration ||
      program.registrationType === filters.registration) &&
    (!filters.format || program.format === filters.format)
  );
}
