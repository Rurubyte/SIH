import type { Accommodation, Amenity, City } from "@/types";
import { clamp } from "@/utils/math";

type PhotonFeature = {
  geometry?: { coordinates?: [number, number] };
  properties?: Record<string, string | undefined>;
};

function inferAmenities(tags: PhotonFeature["properties"]): Amenity[] {
  const hay = JSON.stringify(tags).toLowerCase();
  const out: Amenity[] = [];
  const add = (a: Amenity) => !out.includes(a) && out.push(a);
  if (/wifi|wi-fi/.test(hay)) add("WiFi");
  if (/gym|fitness/.test(hay)) add("NearbyGym");
  if (/laundry/.test(hay)) add("Laundry");
  if (/food|mess|kitchen/.test(hay)) add("FoodIncluded");
  if (/metro|transport|station/.test(hay)) add("TransportAccess");
  else add("StudyFriendly"); // student stays lean toward desks
  if (/quiet/.test(hay)) add("QuietEnvironment");
  if (/hostel|dormitory|students|campus/.test(hay)) add("StudyFriendly");
  return out.length ? out : ["WiFi", "Furnished", "StudyFriendly"];
}

/** Heuristic pricing from centroid + locality (estimated for demo realism). */
function estimateRent(city: City): number {
  const base: Record<City, number> = {
    Delhi: 12000,
    Bengaluru: 15000,
    Mumbai: 18000,
    Pune: 13000,
    Hyderabad: 11000,
    Chennai: 12000,
    Kolkata: 10000,
    Jaipur: 9000,
    Noida: 12500,
    Gurugram: 14000,
  };
  return base[city];
}

/** Turn Photon/OSM-derived points into accommodation-shaped rows so list + maps stay unified. */
export function photonToAccommodation(
  city: City,
  feats: PhotonFeature[],
): Accommodation[] {
  const seen = new Set<string>();
  const out: Accommodation[] = [];

  for (const f of feats) {
    const coords = f.geometry?.coordinates;
    if (!coords) continue;
    const [lng, lat] = coords;
    const props = f.properties ?? {};
    const rawName =
      props.name ??
      props.street ??
      props.city ??
      `Stay near ${props.district ?? city}`;
    const key = `${lat.toFixed(4)}_${lng.toFixed(4)}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const label = `${rawName}`.slice(0, 52);
    const price = clamp(
      estimateRent(city) + Math.round(((lat % 1) + (lng % 1)) * 3500),
      7000,
      32000,
    );

    const stableId = `osm_${key.replace(/[^\d_-]/g, "")}`;

    const acc: Accommodation = {
      id: stableId,
      title: label,
      type: /flat|apartment/i.test(label) ? "Flat" : /hostel/i.test(label) ? "Hostel" : "PG",
      city,
      area: props.district ?? props.county ?? props.locality ?? "City center",
      pricePerMonth: price,
      occupancy: 2,
      images: [
        "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=70",
      ],
      amenities: inferAmenities(props),
      rating: clamp(4.1 + Math.sin(lat * 31) * 0.25, 3.9, 4.85),
      safetyScore: Math.round(clamp(80 + lat * 0.08, 72, 92)),
      roommateAvailability: 4,
      coordinates: { lat, lng },
      nearby: [
        { label: "Metro / transit", kind: "metro", distanceKm: +(0.9 + lng % 0.08).toFixed(1) },
        { label: "Grocery", kind: "shop", distanceKm: +(0.35 + lat % 0.06).toFixed(1) },
      ],
      reviews: [],
    };
    out.push(acc);
    if (out.length >= 10) break;
  }

  return out;
}
