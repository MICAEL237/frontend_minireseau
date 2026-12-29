"use client";

import "leaflet/dist/leaflet.css";

import { MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const SALON_LATITUDE = 9.29512;
export const SALON_LONGITUDE = 13.38568;

const OSM_URL = "https://www.openstreetmap.org/?mlat=9.29512&mlon=13.38568#map=17/9.29512/13.38568";

export function SalonMap() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let mapInstance: import("leaflet").Map | null = null;
    let invalidateTimer: ReturnType<typeof setTimeout> | null = null;

    async function initMap() {
      if (!containerRef.current) return;

      try {
        const L = await import("leaflet");
        if (cancelled || !containerRef.current) return;

        const map = L.map(containerRef.current, {
          center: [SALON_LATITUDE, SALON_LONGITUDE],
          zoom: 16,
          scrollWheelZoom: true,
        });
        mapInstance = map;

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);

        L.circle([SALON_LATITUDE, SALON_LONGITUDE], {
          radius: 65,
          color: "#ff2d75",
          weight: 1,
          fillColor: "#ff2d75",
          fillOpacity: 0.12,
        }).addTo(map);

        const marker = L.marker([SALON_LATITUDE, SALON_LONGITUDE], {
          title: "GigiBeauty · New Town Palace, Garoua",
          icon: L.icon({
            iconUrl: "/logo-gigibeauty-rond.png",
            iconSize: [54, 54],
            iconAnchor: [27, 54],
            popupAnchor: [0, -50],
            className: "gigi-beauty-marker",
          }),
        }).addTo(map);

        marker.bindPopup(
          `<div class="gigi-map-popup"><strong>GigiBeauty</strong><span>New Town Palace · Garoua</span><small>Latitude ${SALON_LATITUDE} · Longitude ${SALON_LONGITUDE}</small></div>`,
        );

        invalidateTimer = setTimeout(() => {
          if (!cancelled) map.invalidateSize();
        }, 0);
      } catch {
        if (!cancelled) {
          setError("Impossible de charger la carte interactive pour le moment.");
        }
      }
    }

    void initMap();

    return () => {
      cancelled = true;
      if (invalidateTimer) clearTimeout(invalidateTimer);
      mapInstance?.remove();
    };
  }, []);

  return (
    <section className="salon-map-section" id="notre-carte" aria-labelledby="salon-map-title">
      <header className="salon-map-heading">
        <div>
          <span>Nous trouver</span>
          <h2 id="salon-map-title">GigiBeauty sur la carte</h2>
          <p>New Town Palace · Garoua, Cameroun</p>
        </div>
        <div className="salon-map-coordinates">
          <MapPin size={15} aria-hidden="true" />
          <span>{SALON_LATITUDE}, {SALON_LONGITUDE}</span>
        </div>
      </header>

      <div ref={containerRef} className="salon-map-canvas" role="application" aria-label="Carte interactive OpenStreetMap du salon GigiBeauty à Garoua" />

      {error && <p className="register-alert register-alert-error" role="alert">{error}</p>}

      <footer className="salon-map-footer">
        <span>Carte interactive OpenStreetMap · Zoomez et déplacez la carte</span>
        <a href={OSM_URL} target="_blank" rel="noopener noreferrer">
          Ouvrir dans OpenStreetMap
        </a>
      </footer>
    </section>
  );
}
