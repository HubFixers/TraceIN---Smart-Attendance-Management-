
  export class LocationService {

    static isWithinPremises(latitude: number, longitude: number, premiseLat: number, premiseLng: number, premiseRadius: number): {
      withinRange: boolean;
      distance: number;
    } {
      const distance = this.calculateDistance(
        latitude,
        longitude,
        premiseLat,
        premiseLng,
      );
      
      return {
        withinRange: distance <= premiseRadius,
        distance: distance,
      };
    }
  
    static calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
      const R = 6371e3 // Earth's radius in meters
      const φ1 = (lat1 * Math.PI) / 180
      const φ2 = (lat2 * Math.PI) / 180
      const Δφ = ((lat2 - lat1) * Math.PI) / 180
      const Δλ = ((lon2 - lon1) * Math.PI) / 180
  
      const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  
      return R * c // Distance in meters
    }

  
    static async trackLocationInBackground(): Promise<number | null> {
      if (!navigator.geolocation) {
        return null
      }
  
      return navigator.geolocation.watchPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: new Date().toISOString(),
          }
  
          // Store location updates for offline sync
          const locationHistory = JSON.parse(localStorage.getItem("locationHistory") || "[]")
          locationHistory.push(location)
  
          // Keep only last 100 locations to prevent storage overflow
          if (locationHistory.length > 100) {
            locationHistory.shift()
          }
  
          localStorage.setItem("locationHistory", JSON.stringify(locationHistory))
        },
        (error) => {
          console.error("Background location tracking error:", error)
        },
        {
          enableHighAccuracy: false,
          timeout: 60000,
          maximumAge: 300000,
        },
      )
    }
  }
  