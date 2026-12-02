import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import { useTranslation } from "react-i18next";
import { destinationPinIcon } from "./mapIcons";

const ClickHandler = ({ onPick }) => {
  useMapEvents({
    click(e) {
      onPick([e.latlng.lng, e.latlng.lat]);
    },
  });
  return null;
};

const Recenter = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center?.[0] != null && center?.[1] != null) {
      map.setView([center[1], center[0]], map.getZoom() || 15);
    }
  }, [center, map]);
  return null;
};

export const MapPicker = ({ coords = [72.845, 19.228], onChange, destinationLabel }) => {
  const { t } = useTranslation();
  const safeCoords =
    Array.isArray(coords) && coords.length === 2 ? coords : [72.845, 19.228];

  const handlePick = (lngLat) => {
    if (typeof onChange === "function") {
      onChange(lngLat);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <div className="h-52 w-full">
        <MapContainer
          center={[safeCoords[1], safeCoords[0]]}
          zoom={15}
          scrollWheelZoom={false}
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Recenter center={safeCoords} />
          <ClickHandler onPick={handlePick} />
          <Marker
            position={[safeCoords[1], safeCoords[0]]}
            icon={destinationPinIcon}
            draggable
            eventHandlers={{
              dragend(e) {
                const pos = e.target.getLatLng();
                handlePick([pos.lng, pos.lat]);
              },
            }}
          >
            <Popup>{destinationLabel || t("map.destinationMark")}</Popup>
          </Marker>
        </MapContainer>
      </div>
      <div className="flex items-center justify-between gap-2 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
        <span>{t("map.tapOrDrag")}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-red-700">
          <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
          {destinationLabel || t("map.destinationMark")}
        </span>
      </div>
    </div>
  );
};
