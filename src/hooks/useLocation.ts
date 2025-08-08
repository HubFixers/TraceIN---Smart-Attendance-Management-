
import { useGeolocated } from "react-geolocated";

export const useLocation = () => {
    const { coords, isGeolocationAvailable, isGeolocationEnabled } =
        useGeolocated({
            positionOptions: {
                enableHighAccuracy: true,
            },
            userDecisionTimeout: 5000,
            watchPosition: true,
        });
        return {
            isGeolocationAvailable,
            isGeolocationEnabled,
            coords: coords ? {
                latitude: coords.latitude,
                longitude: coords.longitude,
                accuracy: coords.accuracy,
            } : null,
        }
};