/** Asks the browser for the device's approximate location. Resolves { latitude, longitude }. */
export function requestDeviceLocation() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Your browser cannot share location. Type your city or ZIP code instead.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      () => reject(new Error('We could not get your location. Type your city or ZIP code instead.')),
      { enableHighAccuracy: false, timeout: 10000 },
    );
  });
}
