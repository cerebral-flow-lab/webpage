export const site = {
  title: "Franca Schmid",
  tagline: "Flow and transport processes in the brain",
  footerLine:
    "SNF Ambizione Fellow | Junior group leader | @ University of Bern",
};

export interface NavItem {
  label: string;
  path: string;
}

/** The header menu, in the order of the old site. */
export const nav: NavItem[] = [
  { label: "Home", path: "/" },
  { label: "Research", path: "/research/" },
  { label: "Team", path: "/team/" },
  { label: "Publications", path: "/publications/" },
  { label: "CV", path: "/cv/" },
  { label: "Contact", path: "/contact/" },
];
