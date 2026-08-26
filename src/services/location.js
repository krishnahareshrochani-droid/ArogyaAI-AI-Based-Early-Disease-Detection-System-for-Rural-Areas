/**
 * Location service (react-native-geolocation + react-native-maps helpers).
 * Provides the device GPS position for the nearby health-centre finder.
 * Works with cached data when GPS is off (last known / offline cache).
 */
import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';

export async function requestLocationPermission() {
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }
  return true;
}

export function getCurrentLocation(timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
      },
      (err) => reject(err),
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 60000 }
    );
  });
}

// Default fallback location (India centroid) used only when GPS unavailable
// and no cache exists – prevents crashes on first run offline.
export const FALLBACK_LOCATION = { lat: 20.5937, lng: 78.9629 };
