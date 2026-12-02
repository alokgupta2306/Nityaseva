import L from "leaflet";

export const destinationPinIcon = L.divIcon({
  className: "",
  html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
    <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.35));">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.268 21.732 0 14 0z" fill="#DC2626"/>
      <circle cx="14" cy="14" r="5.5" fill="#FFFFFF"/>
    </svg>
  </div>`,
  iconSize: [0, 0],
  iconAnchor: [0, 0],
  popupAnchor: [0, -34],
});

export const workerDotIcon = L.divIcon({
  className: "",
  html: `<div style="position:relative;width:20px;height:20px;display:flex;align-items:center;justify-content:center;">
    <span style="position:absolute;width:20px;height:20px;border-radius:9999px;background:rgba(15,118,110,0.28);"></span>
    <span style="width:12px;height:12px;border-radius:9999px;background:#0F766E;border:2.5px solid #FFFFFF;box-shadow:0 1px 4px rgba(0,0,0,0.4);"></span>
  </div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -10],
});

