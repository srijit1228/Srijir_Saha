export interface RouteData {
  coordinates: [number, number][]; // Lat, Lng
  distance: number; // in meters
  duration: number; // in seconds
  primaryRoad: string; // The main highway/road name detected
}

export const fetchRealRoute = async (
  start: [number, number], 
  end: [number, number]
): Promise<RouteData | null> => {
  try {
    // OSRM requires Longitude,Latitude format
    const startStr = `${start[1]},${start[0]}`;
    const endStr = `${end[1]},${end[0]}`;
    
    // Requesting steps=true to analyze the road names if needed, or rely on legs
    const url = `https://router.project-osrm.org/route/v1/driving/${startStr};${endStr}?overview=full&geometries=geojson&steps=true`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (!data.routes || data.routes.length === 0) {
      throw new Error("No route found");
    }

    const route = data.routes[0];
    
    // Detect Primary Road
    // 1. Try to use the summary which is usually the main road name
    // 2. If generic, look at the longest step
    let primaryRoad = "Fastest Route";
    if (route.legs && route.legs.length > 0) {
        // OSRM often puts the main highway names in the summary (e.g., "NH 19, Kona Expressway")
        if (route.legs[0].summary) {
            primaryRoad = route.legs[0].summary;
        } 
    }

    // Convert GeoJSON (Lon,Lat) to Leaflet (Lat,Lon)
    const coordinates = route.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]] as [number, number]);

    return {
      coordinates,
      distance: route.distance,
      duration: route.duration,
      primaryRoad
    };
  } catch (error) {
    console.error("Routing Error:", error);
    return null;
  }
};