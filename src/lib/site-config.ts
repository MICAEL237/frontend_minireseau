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
  "GigiBeauty — Salon de coiffure à Garoua | Votre beauté, notre priorité";

export const SITE_DESCRIPTION =
  "GigiBeauty, salon de coiffure à New Town Palace à Garoua dirigé par Giletta. " +
  "Découvrez le catalogue complet de coiffures, consultez les créations en détail, " +
  "explorez les publications et réservez votre rendez-vous en ligne. " +
  "Application web développée par Micael Lienou (lienoumicael@gmail.com).";

export const SITE_KEYWORDS = [
  "GigiBeauty",
  "salon de coiffure Garoua",
  "coiffure Garoua",
  "coiffeur New Town Palace Garoua",
  "salon de beauté Garoua",
  "catalogue coiffures Garoua",
  "réservation coiffure en ligne Garoua",
  "coiffure africaine",
  "tresses et tissage Garoua",
  "Giletta coiffure",
  "Micael Lienou",
];

export const DEVELOPER_NAME = "Micael Lienou";

export const DEVELOPER_EMAIL = "lienoumicael@gmail.com";

export const SALON_NAME = "GigiBeauty";

export const SALON_FOUNDER = "Giletta";

export const SALON_ADDRESS = "New Town Palace, Garoua, Cameroun";
