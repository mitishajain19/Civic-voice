import re
from typing import Dict, List, Any

# Localities known in Smart City demo (Indore & standard civic areas)
KNOWN_LOCALITIES = [
    "Vijay Nagar", "Palasia", "Old Palasia", "New Palasia", "Rajwada",
    "Bhanwarkuan", "Scheme 54", "Scheme 78", "Super Corridor", "MR-10",
    "AB Road", "Annapurna Road", "Sapna Sangeeta", "Chhappan Dukan", "Sarafa",
    "Geeta Bhawan", "Bengali Square", "Khajrana", "Tilak Nagar", "LIG Colony",
    "MIG Colony", "Rau", "Pardesipura", "Malwa Mill", "Bhawarkuan", "Ranjit Hanuman"
]

ORGANIZATIONS = [
    "Nagar Nigam", "IMC", "Indore Municipal Corporation", "Jal Board",
    "Electricity Board", "PWD", "MPPKVVCL", "Smart City Development", "Police"
]

SERVICES = [
    "water supply", "water tanker", "kachra gaadi", "garbage vehicle",
    "door to door collection", "drainage cleaning", "fogging machine",
    "city bus", "ambulance", "electricity supply", "pipeline maintenance"
]

INFRASTRUCTURE = [
    "transformer", "electric pole", "overhead wire", "manhole", "gutter",
    "speed breaker", "traffic light", "bus stop", "pothole", "street light",
    "pipeline", "boring", "paved road", "footpath", "drainage line"
]

def extract_entities(text: str) -> Dict[str, List[str]]:
    """
    Extracts civic entities: locations, durations, services, infrastructure, organizations.
    """
    if not text:
        return {
            "locations": [],
            "durations": [],
            "services": [],
            "infrastructure": [],
            "organizations": []
        }
    
    text_lower = text.lower()
    
    # 1. Locations
    locations = []
    for loc in KNOWN_LOCALITIES:
        if loc.lower() in text_lower:
            locations.append(loc)
    # Generic ward/sector regex
    ward_matches = re.findall(r'\b(?:ward|sector|scheme|colony|block)\s*(?:no\.?|number)?\s*([0-9a-zA-Z-]+)\b', text, re.IGNORECASE)
    for m in ward_matches:
        locations.append(f"Sector/Ward {m}")
    
    # 2. Durations (e.g. 3 days, since yesterday, pichle 2 din se, kal se)
    durations = []
    duration_patterns = [
        r'\b(?:since|from|for)\s+(?:yesterday|last\s+\w+|\d+\s*(?:days?|hours?|weeks?|months?))\b',
        r'\b\d+\s*(?:din|ghante|hafte|maheene|saal)\s*(?:se|tak)?\b',
        r'\bpichle\s+\d+\s*(?:din|hafte|ghante)\b',
        r'\bkal\s+se\b',
        r'\baaj\s+subah\s+se\b',
        r'\bपिछले\s+\d+\s*दिनों\s*से\b',
        r'\bतीन\s*दिन\s*से\b',
        r'\bदो\s*हफ्ते\s*से\b'
    ]
    for pattern in duration_patterns:
        for match in re.findall(pattern, text, re.IGNORECASE):
            durations.append(match.strip())
            
    # 3. Services
    extracted_services = []
    for s in SERVICES:
        if s in text_lower or (s == "water tanker" and "tanker" in text_lower) or (s == "kachra gaadi" and "kachra" in text_lower):
            extracted_services.append(s.title())
            
    # 4. Infrastructure
    extracted_infra = []
    for infra in INFRASTRUCTURE:
        if infra in text_lower or (infra == "pothole" and "gaddhe" in text_lower) or (infra == "transformer" and "transformer" in text_lower):
            extracted_infra.append(infra.title())
            
    # 5. Organizations
    extracted_orgs = []
    for org in ORGANIZATIONS:
        if org.lower() in text_lower:
            extracted_orgs.append(org)
            
    return {
        "locations": list(set(locations)),
        "durations": list(set(durations)),
        "services": list(set(extracted_services)),
        "infrastructure": list(set(extracted_infra)),
        "organizations": list(set(extracted_orgs))
    }
