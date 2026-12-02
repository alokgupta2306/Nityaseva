import { useState, useCallback } from "react";

export const useGeolocation = () => {
  const [coords, setCoords] = useState(null); // [lng, lat]
  const [accuracy, setAccuracy] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported on this device");
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords([pos.coords.longitude, pos.coords.latitude]);
        setAccuracy(pos.coords.accuracy);
        setLoading(false);
      },
      (err) => {
        setError(err.message || "Unable to fetch location");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, []);

  return { coords, accuracy, error, loading, requestLocation, setCoords };
};