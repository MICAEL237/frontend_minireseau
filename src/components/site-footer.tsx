import { Mail, MapPin, Scissors } from "lucide-react";

import {
  DEVELOPER_EMAIL,
  DEVELOPER_NAME,
  SALON_ADDRESS,
  SALON_FOUNDER,
  SITE_NAME,
} from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <span className="site-footer-mark" aria-hidden="true">
            <Scissors size={16} />
          </span>
          <div>
            <strong>{SITE_NAME}</strong>
            <p>
              Salon de coiffure à {SALON_ADDRESS}, dirigé par {SALON_FOUNDER}.
              Catalogue de coiffures, publications et réservation en ligne.
            </p>
          </div>
        </div>

        <div className="site-footer-meta">
          <span className="site-footer-location">
            <MapPin size={13} aria-hidden="true" /> {SALON_ADDRESS}
          </span>
          <span className="site-footer-credit">
            Développé par <strong>{DEVELOPER_NAME}</strong> ·{" "}
            <a href={`mailto:${DEVELOPER_EMAIL}`}>
              <Mail size={12} aria-hidden="true" /> {DEVELOPER_EMAIL}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
