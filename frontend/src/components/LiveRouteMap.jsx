import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import { useTranslation } from "react-i18next";
import L from "leaflet";
import { destinationPinIcon, workerDotIcon } from "./mapIcons";

const toLatLng = (coords) => {
  if (!Array.isArray(coords) || coords.length !== 2) return null;
  const lng = Number(coords[0]);
  const lat = Number(coords[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return [lat, lng];
};

const FitRouteBounds = ({ points }) => {
  const map = useMap();
  useEffect(() => {
    if (!points || points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 16);
      return;
    }
    const bounds = L.latLngBounds(points);
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 17 });
    }
  }, [points, map]);
  return null;
};

export const LiveRouteMap = ({
  destinationCoords = null,
  destinationLabel = "",
  workerCoords = null,
  workerLabel = "",
  trail = [],
  heightClass = "h-56",
  showLegend = true,
}) => {
  const { t } = useTranslation();

  const destLatLng = useMemo(() => toLatLng(destinationCoords), [destinationCoords]);
  const workerLatLng = useMemo(() => toLatLng(workerCoords), [workerCoords]);

  const trailLatLngs = useMemo(() => {
    const pts = (Array.isArray(trail) ? trail : []).map(toLatLng).filter(Boolean);
    if (workerLatLng) {
      const last = pts[pts.length - 1];
      if (!last || last[0] !== workerLatLng[0] || last[1] !== workerLatLng[1]) {
        pts.push(workerLatLng);
      }
    }
    return pts;
  }, [trail, workerLatLng]);

  const remainingPath = useMemo(() => {
    if (workerLatLng && destLatLng) {
      return [workerLatLng, destLatLng];
    }
    return [];
  }, [workerLatLng, destLatLng]);

  const allPoints = useMemo(() => {
    const pts = [...trailLatLngs];
    if (destLatLng) pts.push(destLatLng);
    if (workerLatLng && pts.length === 0) pts.push(workerLatLng);
    return pts;
  }, [trailLatLngs, destLatLng, workerLatLng]);

  const initialCenter = destLatLng || workerLatLng || [19.228, 72.845];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <div className={`${heightClass} w-full`}>
        <MapContainer
          center={initialCenter}
          zoom={16}
          scrollWheelZoom={false}
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitRouteBounds points={allPoints} />

          {trailLatLngs.length >= 2 && (
            <Polyline
              positions={trailLatLngs}
              pathOptions={{ color: "#0F766E", weight: 4, opacity: 0.9 }}
            />
          )}

          {remainingPath.length === 2 && (
            <Polyline
              positions={remainingPath}
              pathOptions={{
                color: "#DC2626",
                weight: 3,
                dashArray: "6, 8",
                opacity: 0.85,
              }}
            />
          )}

          {destLatLng && (
            <Marker position={destLatLng} icon={destinationPinIcon}>
              <Popup>{destinationLabel || t("map.destinationMark")}</Popup>
            </Marker>
          )}

          {workerLatLng && (
            <Marker position={workerLatLng} icon={workerDotIcon}>
              <Popup>{workerLabel || t("map.workerDot")}</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {showLegend && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-3 py-2 text-[11px] text-slate-700">
          {destLatLng && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-red-700">
              <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
              {destinationLabel || t("map.destinationMark")}
            </span>
          )}
          {workerLatLng && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F766E]">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-white bg-[#0F766E] ring-1 ring-[#0F766E]" />
              {workerLabel || t("map.workerDot")}
            </span>
          )}
          {workerLatLng && destLatLng && (
            <span className="text-slate-500">{t("map.followingPath")}</span>
          )}
        </div>
      )}
    </div>
  );
};
