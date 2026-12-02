import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";

const defaultPin = L.divIcon({
  className: "",
  html: '<div style="width:18px;height:18px;border-radius:9999px;background:#0F766E;border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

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

export const MapPicker = ({ coords = [72.845, 19.228], onChange }) => {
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
            icon={defaultPin}
            draggable
            eventHandlers={{
              dragend(e) {
                const pos = e.target.getLatLng();
                handlePick([pos.lng, pos.lat]);
              },
            }}
          />
        </MapContainer>
      </div>
      <div className="flex items-center justify-between bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
        <span>Tap map or drag pin to adjust location</span>
        <span className="font-mono">
          {safeCoords[1].toFixed(5)}, {safeCoords[0].toFixed(5)}
        </span>
      </div>
    </div>
  );
};