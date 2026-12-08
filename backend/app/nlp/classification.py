import re
from typing import Dict, Tuple, Any
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

# 10 official categories
CIVIC_CATEGORIES = [
    "Water Supply",
    "Roads",
    "Sanitation",
    "Electricity",
    "Drainage",
    "Transportation",
    "Streetlights",
    "Public Safety",
    "Public Health",
    "Other"
]

# Department mapping
DEPARTMENT_MAP = {
    "Water Supply": "Public Health Engineering / Jal Board",
    "Roads": "Public Works Department (PWD)",
    "Sanitation": "Solid Waste Management Department",
    "Electricity": "Electricity Distribution Board",
    "Drainage": "Sewage & Drainage Department",
    "Transportation": "City Transport & Traffic Department",
    "Streetlights": "Street Lighting & Electrical Division",
    "Public Safety": "City Police & Municipal Enforcement",
    "Public Health": "District Health & Sanitation Officer",
    "Other": "General Citizen Grievance Cell"
}

# Rich multi-lingual training seed data (English, Hindi, Hinglish)
TRAINING_SAMPLES = [
    # Water Supply
    ("Water supply has been interrupted for three days in our sector.", "Water Supply"),
    ("Low water pressure in municipal pipeline, cannot fill overhead tank.", "Water Supply"),
    ("Pani nahi aa raha hai subah se, pipeline toot gayi hai.", "Water Supply"),
    ("Hamare area mein paani ki supply band hai.", "Water Supply"),
    ("Drinking water is muddy and contaminated with dirt.", "Water Supply"),
    ("Ganda pani aa raha hai nal mein se peene layaq nahi hai.", "Water Supply"),
    ("Water tanker didn't arrive today, people are queuing up.", "Water Supply"),
    ("Pipeline burst on main road, huge water leakage happening.", "Water Supply"),
    ("3 din se paani nahi aaya kripya jaldi supply chalu karein.", "Water Supply"),
    ("Water problem in Vijay Nagar, borewell is dry.", "Water Supply"),
    ("नल में पानी नहीं आ रहा है, पानी की सख्त किल्लत है।", "Water Supply"),
    ("दूषित पानी की सप्लाई हो रही है, बीमारी फैलने का डर है।", "Water Supply"),
    ("जल प्रदाय विभाग द्वारा टैंकर नहीं भेजा गया।", "Water Supply"),

    # Roads
    ("Huge potholes on main road causing severe traffic jams.", "Roads"),
    ("Sadak par bahut bade gaddhe ho gaye hain accident ho sakta hai.", "Roads"),
    ("Road surface completely broken and peeled off after rains.", "Roads"),
    ("Tar road damaged near metro pillar, vehicles getting punctured.", "Roads"),
    ("Raste par gaddha hai bike wale gir rahe hain.", "Roads"),
    ("Speed breaker is broken and dangerous without warning paint.", "Roads"),
    ("Under construction road left open with gravel and stones everywhere.", "Roads"),
    ("सड़क में बहुत बड़े गड्ढे हैं, दुर्घटना की आशंका बनी रहती है।", "Roads"),
    ("बारिश के कारण मुख्य सड़क पूरी तरह टूट चुकी है।", "Roads"),
    ("डामरीकरण घटिया किया गया था, सड़क उखड़ गई।", "Roads"),
    ("Road leveling required urgently in Scheme 54.", "Roads"),

    # Sanitation
    ("Garbage dump overflowing on street corner, foul smell spreading.", "Sanitation"),
    ("Kachra gaadi nahi aayi pichle teen din se.", "Sanitation"),
    ("Door to door waste collector skipped our lane completely.", "Sanitation"),
    ("Kachra sadak par phek diya gaya hai safai karmchari nahi aa rahe.", "Sanitation"),
    ("Dead animal lying on roadside, urgent sanitization required.", "Sanitation"),
    ("Trash bin is broken and stray animals spreading garbage.", "Sanitation"),
    ("कचरा गाड़ी पिछले 4 दिनों से नहीं आई है, गंदगी फैल रही है।", "Sanitation"),
    ("सड़क किनारे कचरे का ढेर लगा हुआ है, बदबू आ रही है।", "Sanitation"),
    ("सफाई कर्मचारी नियमित रूप से नहीं आ रहे हैं।", "Sanitation"),
    ("Plastic and biomedical waste dumped openly near park.", "Sanitation"),

    # Electricity
    ("Frequent power cuts lasting 6 hours without prior notice.", "Electricity"),
    ("Transformer sparked loudly and smoke is coming out.", "Electricity"),
    ("High voltage fluctuation damaged household appliances.", "Electricity"),
    ("Bijli nahi hai raat se pura colony andhere mein hai.", "Electricity"),
    ("Transformer se aag nikal rahi hai dhyan dijiye.", "Electricity"),
    ("Electric wire hanging loose dangerously over pedestrian walkway.", "Electricity"),
    ("Meter is running excessively fast and burning smell noticed.", "Electricity"),
    ("बिजली के तार लटक रहे हैं, करंट का खतरा है।", "Electricity"),
    ("ट्रांसफार्मर में आग लग गई है, तुरंत बिजली बंद करें।", "Electricity"),
    ("बार-बार बिजली कटौती हो रही है, कोई सुनवाई नहीं है।", "Electricity"),

    # Drainage
    ("Sewage water overflowing into residential colony and ground floor.", "Drainage"),
    ("Open manhole on busy road, someone could fall inside.", "Drainage"),
    ("Gutter block ho gaya hai ganda pani bahar beh raha hai.", "Drainage"),
    ("Manhole ka dhakkan toota hua hai andhere mein dikhta nahi.", "Drainage"),
    ("Drainage line choked due to plastic waste and silt.", "Drainage"),
    ("Stormwater drain clogged causing waterlogging in our lane.", "Drainage"),
    ("नाली चोक हो गई है और गंदा पानी घरों के आगे भर गया है।", "Drainage"),
    ("सीवर लाइन उफन रही है, मैनहोल का ढक्कन गायब है।", "Drainage"),
    ("गंदे नाले की सफाई तुरंत करवाएं, जलभराव हो चुका है।", "Drainage"),

    # Transportation
    ("City bus route 14 is never on time, students waiting for hours.", "Transportation"),
    ("Auto rickshaws overcharging and refusing to run by meter.", "Transportation"),
    ("Bus stop shed is broken, no seating for senior citizens.", "Transportation"),
    ("Bus nahi aati time pe log pareshan ho rahe hain.", "Transportation"),
    ("Illegal parking on main avenue blocking ambulance pathway.", "Transportation"),
    ("बस स्टॉप पर शेड नहीं है और बसें समय पर नहीं आती हैं।", "Transportation"),
    ("अवैध ऑटो पार्किंग के कारण रास्ता पूरी तरह जाम रहता है।", "Transportation"),

    # Streetlights
    ("Street lights have been off for a week, whole street is pitch dark.", "Streetlights"),
    ("Pole number 45 light is blinking and sparking.", "Streetlights"),
    ("Streetlight kharab hai raat ko andhere mein chori ka dar hai.", "Streetlights"),
    ("Khambhe ki roshni band hai pichle ek hafte se.", "Streetlights"),
    ("Solar street lights installed recently are not turning on at night.", "Streetlights"),
    ("स्ट्रीट लाइट बंद है, शाम होते ही सड़क पर अंधेरा छा जाता है।", "Streetlights"),
    ("खंभे की लाइट कई दिनों से खराब पड़ी है, तुरंत बदलें।", "Streetlights"),

    # Public Safety
    ("Drunkards gathering at night near corner creating nuisance.", "Public Safety"),
    ("Stray dogs pack attacking pedestrians and two-wheelers.", "Public Safety"),
    ("CCTV cameras in the market square are non-functional.", "Public Safety"),
    ("Awara kutte bacho par hamla kar rahe hain emergency action chahiye.", "Public Safety"),
    ("Late night racing and loud silencers disturbing peace.", "Public Safety"),
    ("असामाजिक तत्वों का जमावड़ा लगा रहता है, गश्त बढ़ाई जाए।", "Public Safety"),
    ("आवारा कुत्तों का आतंक है, बच्चों का बाहर निकलना दूभर हो गया है।", "Public Safety"),

    # Public Health
    ("Dengue and malaria mosquito breeding in stagnant water pool.", "Public Health"),
    ("Medical dispensary has no doctor available and medicines out of stock.", "Public Health"),
    ("Machharo ki dawai ka chidkaav nahi hua hai dengue fail raha hai.", "Public Health"),
    ("Fogging machine not sent to our ward despite multiple requests.", "Public Health"),
    ("मलेरिया और डेंगू के मच्छर पनप रहे हैं, फॉगिंग करवाई जाए।", "Public Health"),
    ("प्राथमिक स्वास्थ्य केंद्र पर डॉक्टर उपलब्ध नहीं हैं।", "Public Health"),

    # Other
    ("Need information regarding property tax rebate procedure.", "Other"),
    ("Public park gate lock is rusted and benches are broken.", "Other"),
    ("Community hall booking portal is showing payment failure.", "Other"),
    ("Park mein safai aur maintenance karwaya jaye.", "Other"),
    ("पार्क की घास बड़ी हो गई है और झूले टूट चुके हैं।", "Other")
]

class ComplaintClassifier:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(
            ngram_range=(1, 3),
            max_features=5000,
            sublinear_tf=True
        )
        self.model = LogisticRegression(
            C=2.5,
            class_weight="balanced",
            max_iter=500,
            random_state=42
        )
        self._fit()

    def _fit(self):
        texts = [s[0] for s in TRAINING_SAMPLES]
        labels = [s[1] for s in TRAINING_SAMPLES]
        X = self.vectorizer.fit_transform(texts)
        self.model.fit(X, labels)

    def classify(self, text: str) -> Tuple[str, float, Dict[str, float], str]:
        """
        Classifies input text into one of 10 categories.
        Returns (predicted_category, confidence, probabilities_dict, department).
        """
        if not text or not text.strip():
            return ("Other", 0.5, {"Other": 1.0}, DEPARTMENT_MAP["Other"])
        
        # Rule-based heuristics for high-precision civic patterns
        text_lower = text.lower()
        if any(w in text_lower for w in ["pani", "paani", "water supply", "nal", "water tanker", "जल प्रदाय", "drinking water", "boring"]):
            boost_cat = "Water Supply"
        elif any(w in text_lower for w in ["pothole", "gaddhe", "sadak", "road broken", "डामर", "tar road"]):
            boost_cat = "Roads"
        elif any(w in text_lower for w in ["kachra", "garbage", "trash", "dustbin", "waste", "कचरा"]):
            boost_cat = "Sanitation"
        elif any(w in text_lower for w in ["bijli", "transformer", "power cut", "voltage", "current", "बिजली"]):
            boost_cat = "Electricity"
        elif any(w in text_lower for w in ["drainage", "sewage", "gutter", "manhole", "sewer", "नाली", "सीवर"]):
            boost_cat = "Drainage"
        elif any(w in text_lower for w in ["streetlight", "street light", "roshni", "pole light", "स्ट्रीट लाइट"]):
            boost_cat = "Streetlights"
        elif any(w in text_lower for w in ["bus", "auto", "parking", "traffic jam", "बस"]):
            boost_cat = "Transportation"
        elif any(w in text_lower for w in ["stray dog", "awara kutte", "drunkard", "police", "suraksha", "सुरक्षा"]):
            boost_cat = "Public Safety"
        elif any(w in text_lower for w in ["dengue", "malaria", "fogging", "dispensary", "doctor", "मच्छर"]):
            boost_cat = "Public Health"
        else:
            boost_cat = None

        X = self.vectorizer.transform([text])
        probs = self.model.predict_proba(X)[0]
        classes = self.model.classes_

        prob_dict = {cls: float(p) for cls, p in zip(classes, probs)}
        
        # Fill missing categories with 0.0
        for cat in CIVIC_CATEGORIES:
            if cat not in prob_dict:
                prob_dict[cat] = 0.01

        # If keyword heuristic matched strongly, calibrate
        if boost_cat and prob_dict.get(boost_cat, 0) < 0.65:
            prob_dict[boost_cat] = max(prob_dict.get(boost_cat, 0), 0.72)
            # Re-normalize
            total = sum(prob_dict.values())
            prob_dict = {k: v / total for k, v in prob_dict.items()}

        best_category = max(prob_dict, key=prob_dict.get)
        confidence = float(prob_dict[best_category])
        department = DEPARTMENT_MAP.get(best_category, "Municipal Corporation")

        return (best_category, round(confidence, 3), prob_dict, department)

# Singleton classifier instance
classifier = ComplaintClassifier()
