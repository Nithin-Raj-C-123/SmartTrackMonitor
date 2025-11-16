import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import type { TrackSection } from "@shared/schema";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Custom marker icons for different statuses
const createCustomIcon = (status: string) => {
  const colors = {
    safe: "#16a34a",
    faulty: "#ca8a04",
    critical: "#dc2626",
  };

  const color = colors[status as keyof typeof colors] || colors.safe;

  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="
        background-color: ${color};
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      "></div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

interface GPSMapViewProps {
  sections: TrackSection[];
  onSectionClick?: (section: TrackSection) => void;
}

function MapUpdater({ sections }: { sections: TrackSection[] }) {
  const map = useMap();

  useEffect(() => {
    if (sections.length > 0) {
      const bounds = L.latLngBounds(
        sections.map((s) => [Number(s.latitude), Number(s.longitude)] as [number, number])
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [sections, map]);

  return null;
}

export function GPSMapView({ sections, onSectionClick }: GPSMapViewProps) {
  // Default center (India railway network center)
  const defaultCenter: [number, number] = [20.5937, 78.9629];
  const defaultZoom = 5;

  return (
    <div className="w-full h-[600px] rounded-md overflow-hidden border border-border">
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ height: "100%", width: "100%" }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater sections={sections} />
        {sections.map((section) => (
          <Marker
            key={section.id}
            position={[Number(section.latitude), Number(section.longitude)]}
            icon={createCustomIcon(section.status)}
            eventHandlers={{
              click: () => onSectionClick?.(section),
            }}
          >
            <Popup>
              <div className="space-y-1">
                <p className="font-semibold">{section.sectionName}</p>
                <p className="text-xs text-muted-foreground">Status: {section.status}</p>
                <p className="text-xs text-muted-foreground">
                  Inspector: {section.lastInspector || "N/A"}
                </p>
                <p className="text-xs text-muted-foreground font-mono">
                  {Number(section.latitude).toFixed(4)}, {Number(section.longitude).toFixed(4)}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
