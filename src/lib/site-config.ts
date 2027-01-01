const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined);

export const SITE_URL = (configuredSiteUrl ?? "http://localhost:3000").replace(
  /\/+$/,
  "",
);

export const SITE_NAME = "GigiBeauty";

export const SITE_TITLE =
  "GigiBeauty ? Salon de coiffure ? Garoua | Catalogue & r?servation en ligne";

export const SITE_DESCRIPTION =
  "GigiBeauty est le salon de coiffure de Giletta, situ? ? New Town Palace ? Garoua (Cameroun). " +
  "D?couvrez le catalogue complet des coiffures GigiBeauty, consultez les cr?ations, voyez les publications du salon " +
  "et r?servez votre rendez-vous en ligne. " +
  "Application web d?velopp?e par Micael Lienou (lienoumicael@gmail.com).";

export const SITE_KEYWORDS = [
  "GigiBeauty",
  "Gigi Beauty",
  "salon de coiffure Garoua",
  "coiffure Garoua",
  "coiffeuse Garoua",
  "salon de beaut? Garoua",
  "coiffeur New Town Palace Garoua",
  "catalogue coiffures Garoua",
  "r?servation coiffure en ligne Garoua",
  "rendez-vous coiffure Garoua",
  "coiffure africaine Garoua",
  "tresses Garoua",
  "tissage Garoua",
  "Giletta coiffure",
  "Micael Lienou",
  "lienoumicael@gmail.com",
  "d?velopp? par Micael Lienou",
];

export const DEVELOPER_NAME = "Micael Lienou";

export const DEVELOPER_EMAIL = "lienoumicael@gmail.com";

export const SALON_NAME = "GigiBeauty";

export const SALON_FOUNDER = "Giletta";

export const SALON_ADDRESS = "New Town Palace, Garoua, Cameroun";
