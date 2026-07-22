import json
import random
from datetime import datetime, timedelta

def get_random_date():
    start = datetime.now() - timedelta(days=30)
    end = datetime.now()
    return start + timedelta(seconds=random.randint(0, int((end - start).total_seconds())))

# Generate Complaints (40 records)
complaint_types = ["digital_arrest", "courier_scam", "investment_fraud", "otp_fraud"]
cities = ["New Delhi", "Mumbai", "Bangalore"]
wards = ["Zone 1", "Zone 2", "Zone 3", "Zone 4", "Zone 5"]

# Create 3 fraud rings
phones = ["PH-" + str(random.randint(1000, 9999)) for _ in range(3)] + ["PH-" + str(random.randint(1000, 9999)) for _ in range(25)]
accounts = ["AC-" + str(random.randint(1000, 9999)) for _ in range(3)] + ["AC-" + str(random.randint(1000, 9999)) for _ in range(25)]
devices = ["DV-" + str(random.randint(1000, 9999)) for _ in range(3)] + ["DV-" + str(random.randint(1000, 9999)) for _ in range(25)]

complaints = []
for i in range(1, 41):
    # First 12 are part of 3 rings
    if i <= 12:
        ring = i % 3
        phone = phones[ring]
        account = accounts[ring]
        device = devices[ring]
    else:
        phone = random.choice(phones[3:])
        account = random.choice(accounts[3:])
        device = random.choice(devices[3:])
    
    complaints.append({
        "id": f"CMP-{i:03d}",
        "reported_at": get_random_date().isoformat() + "Z",
        "complaint_type": random.choice(complaint_types),
        "linked_phone_hash": phone,
        "linked_account_hash": account,
        "linked_device_hash": device,
        "amount_involved_inr": random.randint(10, 500) * 1000,
        "city": random.choice(cities),
        "ward": random.choice(wards)
    })

# Generate Transcripts
transcripts = []
for c in complaints:
    transcripts.append({
        "id": f"TRN-{c['id']}",
        "complaint_id": c["id"],
        "messages": [
            {"role": "caller", "content": "This is CBI. Your Aadhaar is linked to a parcel containing drugs."},
            {"role": "victim", "content": "What? I didn't send any parcel."},
            {"role": "caller", "content": "Do not disconnect. Transfer money to our safe custody account immediately."}
        ]
    })

# Generate Graph Edges
edges = []
for c in complaints:
    edges.append({"source": c["id"], "target": c["linked_phone_hash"], "relationship": "uses_phone"})
    edges.append({"source": c["id"], "target": c["linked_account_hash"], "relationship": "transfers_to_account"})
    edges.append({"source": c["id"], "target": c["linked_device_hash"], "relationship": "uses_device"})

# Generate Geo Points (60 points, clustered)
geo_points = []
centers = [
    {"lat": 28.6139, "lng": 77.2090, "city": "New Delhi", "ward": "Zone 1"},
    {"lat": 19.0760, "lng": 72.8777, "city": "Mumbai", "ward": "Zone 2"},
    {"lat": 12.9716, "lng": 77.5946, "city": "Bangalore", "ward": "Zone 3"}
]

for i in range(1, 61):
    center = centers[i % 3]
    # Add small random offset to create a cluster
    lat_offset = (random.random() - 0.5) * 0.05
    lng_offset = (random.random() - 0.5) * 0.05
    
    geo_points.append({
        "id": f"GEO-{i:03d}",
        "lat": center["lat"] + lat_offset,
        "lng": center["lng"] + lng_offset,
        "incident_type": random.choice(["fraud_complaint", "counterfeit_seizure"]),
        "ward": center["ward"],
        "reported_at": get_random_date().isoformat() + "Z"
    })

# Currency Features
currency_features = [
    {
        "denomination": "500",
        "expected_features": [
            {"feature": "watermark", "description": "Mahatma Gandhi portrait watermark visible when held to light"},
            {"feature": "security_thread", "description": "Windowed thread that shifts green to blue"},
            {"feature": "latent_image", "description": "Denomination numeral visible at an angle"},
            {"feature": "micro_lettering", "description": "Tiny RBI text near portrait"}
        ]
    }
]

import os
os.makedirs("src/data", exist_ok=True)

with open("src/data/complaints.json", "w") as f:
    json.dump(complaints, f, indent=2)

with open("src/data/transcripts.json", "w") as f:
    json.dump(transcripts, f, indent=2)

with open("src/data/graph-edges.json", "w") as f:
    json.dump(edges, f, indent=2)

with open("src/data/geo-points.json", "w") as f:
    json.dump(geo_points, f, indent=2)

with open("src/data/currency-features.json", "w") as f:
    json.dump(currency_features, f, indent=2)

print("Seed data generated successfully.")
