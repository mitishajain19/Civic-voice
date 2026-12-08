import requests
from typing import Optional, Dict, Any, Tuple
from app.core.config import settings

# Geographically accurate centroids and bounding radii for Indore localities
INDORE_LOCALITIES = {
    "Vijay Nagar": {"lat": 22.7533, "lng": 75.8937, "radius": 0.015},
    "Palasia": {"lat": 22.7244, "lng": 75.8839, "radius": 0.012},
    "Rajwada": {"lat": 22.7186, "lng": 75.8554, "radius": 0.010},
    "Bhanwarkuan": {"lat": 22.6926, "lng": 75.8676, "radius": 0.014},
    "Scheme 54": {"lat": 22.7592, "lng": 75.8891, "radius": 0.010},
    "AB Road": {"lat": 22.7380, "lng": 75.8850, "radius": 0.020},
    "Annapurna": {"lat": 22.6980, "lng": 75.8360, "radius": 0.012},
    "Chhappan Dukan": {"lat": 22.7240, "lng": 75.8770, "radius": 0.008},
    "Super Corridor": {"lat": 22.7720, "lng": 75.8310, "radius": 0.025},
    "Khajrana": {"lat": 22.7310, "lng": 75.9120, "radius": 0.015},
}

def reverse_geocode(lat: float, lng: float) -> Tuple[str, str, Optional[str]]:
    """
    Converts (lat, lng) to (formatted_address, locality, place_id).
    Uses Google Geocoding API if GOOGLE_MAPS_API_KEY is configured;
    otherwise uses nearest geographic locality mapping for demonstration.
    """
    # 1. Real Google Geocoding API if key configured
    if settings.GOOGLE_MAPS_API_KEY:
        try:
            url = f"https://maps.googleapis.com/maps/api/geocode/json?latlng={lat},{lng}&key={settings.GOOGLE_MAPS_API_KEY}"
            resp = requests.get(url, timeout=4)
            if resp.status_code == 200:
                data = resp.json()
                if data.get("status") == "OK" and data.get("results"):
                    first_res = data["results"][0]
                    formatted = first_res.get("formatted_address", "")
                    place_id = first_res.get("place_id")
                    
                    # Extract sublocality/locality from address components
                    locality = "Indore"
                    for comp in first_res.get("address_components", []):
                        types = comp.get("types", [])
                        if "sublocality_level_1" in types or "sublocality" in types:
                            locality = comp.get("long_name", locality)
                            break
                        elif "locality" in types:
                            locality = comp.get("long_name", locality)
                            
                    return (formatted, locality, place_id)
        except Exception as e:
            print(f"Google Geocoding call failed, using geographic fallback: {e}")

    # 2. Precise Geographic distance matching to find nearest Indore locality
    nearest_loc = "Indore Central"
    min_dist_sq = 999.0
    for name, coords in INDORE_LOCALITIES.items():
        d_lat = lat - coords["lat"]
        d_lng = lng - coords["lng"]
        dist_sq = (d_lat ** 2) + (d_lng ** 2)
        if dist_sq < min_dist_sq:
            min_dist_sq = dist_sq
            nearest_loc = name

    formatted_address = f"Near Main Road, {nearest_loc}, Indore, Madhya Pradesh 452001, India"
    place_id = f"cv_loc_{nearest_loc.lower().replace(' ', '_')}"
    return (formatted_address, nearest_loc, place_id)
