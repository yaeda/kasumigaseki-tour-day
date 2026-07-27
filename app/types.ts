export type RegistrationType =
  | "required"
  | "not-required"
  | "mixed"
  | "check";

export type ProgramFormat = "in-person" | "online" | "hybrid";

export type Program = {
  id: string;
  agency: string;
  title: string;
  description: string;
  collaboration: string;
  venue: string;
  date: string;
  target: string;
  registration: string;
  contact: string;
  reference: string;
  notes: string;
  url: string;
  page: number;
  days: string[];
  audiences: string[];
  registrationType: RegistrationType;
  format: ProgramFormat;
  categories: string[];
};

export type ProgramData = {
  meta: {
    title: string;
    sourceDate: string;
    eventDates: string[];
    sourceFile: string;
    sourceUrl: string;
    generatedAt: string;
    totalPrograms: number;
    totalAgencies: number;
    totalPages: number;
  };
  agencies: string[];
  programs: Program[];
};
