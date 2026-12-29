import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Inter,
  Pinyon_Script,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { NotificationsProvider } from "@/components/notifications-provider";
import { SiteFooter } from "@/components/site-footer";
import {
  DEVELOPER_EMAIL,
  DEVELOPER_NAME,
  SALON_FOUNDER,
  SALON_NAME,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/site-config";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta-sans",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const pinyonScript = Pinyon_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | GigiBeauty",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  authors: [{ name: DEVELOPER_NAME, url: `mailto:${DEVELOPER_EMAIL}` }],
  creator: `${DEVELOPER_NAME} — ${DEVELOPER_EMAIL}`,
  publisher: `${SITE_NAME} — ${DEVELOPER_NAME}`,
  category: "Beauté & Coiffure",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "fr_CM",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: "/logo-gigibeauty-rond.png",
    apple: "/logo-gigibeauty-rond.png",
  },
  manifest: "/manifest.webmanifest",
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "HairSalon",
      "@id": `${SITE_URL}/#salon`,
      name: SALON_NAME,
      alternateName: "GigiBeauty Salon de coiffure Garoua",
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      image: `${SITE_URL}/logo-gigibeauty-rond.png`,
      slogan: "Votre beauté, notre priorité",
      founder: { "@type": "Person", name: SALON_FOUNDER },
      address: {
        "@type": "PostalAddress",
        streetAddress: "New Town Palace",
        addressLocality: "Garoua",
        addressRegion: "Nord",
        addressCountry: "CM",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 9.29512,
        longitude: 13.38568,
      },
      areaServed: {
        "@type": "City",
        name: "Garoua",
        containedInPlace: { "@type": "Country", name: "Cameroun" },
      },
      priceRange: "FCFA",
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Catalogue des coiffures GigiBeauty",
        url: `${SITE_URL}/coiffures`,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: "fr",
      publisher: { "@id": `${SITE_URL}/#salon` },
      creator: {
        "@type": "Person",
        name: DEVELOPER_NAME,
        email: `mailto:${DEVELOPER_EMAIL}`,
      },
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: `${SITE_NAME} — Catalogue & Réservation`,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      inLanguage: "fr",
      creator: {
        "@type": "Person",
        name: DEVELOPER_NAME,
        email: `mailto:${DEVELOPER_EMAIL}`,
      },
      provider: { "@id": `${SITE_URL}/#salon` },
      offers: { "@type": "Offer", price: "0", priceCurrency: "XAF" },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${jakartaSans.variable} ${cormorant.variable} ${pinyonScript.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <NotificationsProvider>{children}</NotificationsProvider>
        <SiteFooter />
      </body>
    </html>
  );
}
