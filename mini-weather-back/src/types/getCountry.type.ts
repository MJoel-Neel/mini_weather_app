export interface GeoQuery {
  q: string;
  format?: string;
  limit?: number;
}

export interface GeoFeature {
  place_id: number;
  lat: string;
  lon: string;
  display_name: string;
  class: string;
  type: string;
  importance: number;
  address?: {
    country?: string;
    city?: string;
    state?: string;
  };
}