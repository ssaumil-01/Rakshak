import geoPointsData from '../data/geo-points.json';

export interface GeoPoint {
  id: string;
  lat: number;
  lng: number;
  incident_type: 'fraud_complaint' | 'counterfeit_seizure';
  ward: string;
  reported_at: string;
}

export interface AtlasOutput {
  points: GeoPoint[];
  center: [number, number];
}

export function buildAtlasMap(): AtlasOutput {
  // Determine center based on bounds or just default to New Delhi if points exist
  let latSum = 0;
  let lngSum = 0;
  
  const points = geoPointsData as GeoPoint[];

  if (points.length > 0) {
    points.forEach(p => {
      latSum += p.lat;
      lngSum += p.lng;
    });
  }

  const center: [number, number] = points.length > 0 
    ? [latSum / points.length, lngSum / points.length]
    : [28.6139, 77.2090]; // Default New Delhi

  return {
    points,
    center
  };
}
