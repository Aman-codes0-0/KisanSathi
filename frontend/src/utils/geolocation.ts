/**
 * Geolocation helpers for farmers.
 */

export interface Coordinates {
  lat: number;
  lng: number;
}

export const DEFAULT_COORDS: Coordinates = {
  lat: 25.7556, // Ballia, UP
  lng: 84.1614,
};

export async function getCurrentCoordinates(): Promise<Coordinates> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(DEFAULT_COORDS);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        // Fallback to Ballia, UP on error/permission deny
        resolve(DEFAULT_COORDS);
      },
      { timeout: 7000 }
    );
  });
}

