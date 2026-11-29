export type IconName = "mail" | "link" | "twitter" | "github" | "linkedin";

export interface ProfileLink {
  label: string;
  href: string;
  icon: IconName;
}

export const email = "franca.schmid@unibe.ch";

export const address: string[] = [
  "ARTORG Center for Biomedical Engineering Research",
  "Freiburgstrasse 3",
  "3010 Bern, Switzerland",
];

/** Text links on the Contact page. */
export const academicProfiles = [
  {
    label: "Google Scholar",
    href: "https://scholar.google.com/citations?user=YvByLPIAAAAJ&hl=en&oi=ao",
  },
  { label: "ORCID", href: "https://orcid.org/0000-0002-0689-9366" },
];

const mail: ProfileLink = {
  label: "E-mail",
  href: `mailto:${email}`,
  icon: "mail",
};
const twitter: ProfileLink = {
  label: "Twitter",
  href: "https://twitter.com/franca_schmid",
  icon: "twitter",
};
// The group's GitHub organisation. The microBlooM repository is linked from the
// Research page.
const github: ProfileLink = {
  label: "GitHub: cerebral-flow-lab",
  href: "https://github.com/cerebral-flow-lab",
  icon: "github",
};

/** Icon links on the Contact page. */
export const contactLinks: ProfileLink[] = [
  mail,
  {
    label: "University of Bern profile",
    href: "https://www.artorg.unibe.ch/research/cve/group_members/staff/dr_schmid_franca/index_eng.html",
    icon: "link",
  },
  twitter,
  github,
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/franca-schmid/",
    icon: "linkedin",
  },
];

/** Icon links in the footer of every page. */
export const footerLinks: ProfileLink[] = [
  mail,
  twitter,
  github,
  {
    label: "LinkedIn",
    href: "https://ch.linkedin.com/in/franca-schmid",
    icon: "linkedin",
  },
];
