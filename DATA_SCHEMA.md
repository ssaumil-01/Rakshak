# DATA_SCHEMA.md — RAKSHAK Shared Data Core

This file defines the JSON schema for the shared synthetic data core used by Sentinel, Nexus, Atlas, and Shield.

## complaints.json
Array of fraud complaint records. Used by Sentinel (context), Nexus (graph generation), and Atlas (geospatial base).
- `id` (string): Unique identifier (e.g., "CMP-001")
- `reported_at` (string): ISO 8601 timestamp within the last 30 days
- `complaint_type` (enum): "digital_arrest" | "courier_scam" | "investment_fraud" | "otp_fraud"
- `linked_phone_hash` (string): Fictional phone identifier (e.g., "PH-1024")
- `linked_account_hash` (string): Fictional bank account identifier (e.g., "AC-9901")
- `linked_device_hash` (string): Fictional device identifier (e.g., "DV-8842")
- `amount_involved_inr` (number): Realistic INR amount
- `city` (string): Fictional/Real city name (e.g., "New Delhi")
- `ward` (string): Fictional Ward/Zone name (e.g., "Zone 4")

## transcripts.json
Array of chat/call transcripts linked to complaints for Sentinel context.
- `id` (string): Transcript identifier
- `complaint_id` (string): Links to `complaints.json` ID
- `messages` (array):
  - `role` (enum): "caller" | "victim" | "officer" | "citizen"
  - `content` (string): Message content

## graph-edges.json
Array of explicit graph relationships for Nexus visualization.
- `source` (string): ID of a node (e.g., "CMP-001")
- `target` (string): ID of a related node (e.g., "AC-9901" or "PH-1024")
- `relationship` (string): Type of relation (e.g., "uses_account", "calls_phone", "uses_device")

## geo-points.json
Array of geospatial incident points for the Atlas heatmap.
- `id` (string): Unique identifier (e.g., "GEO-001")
- `lat` (number): Latitude (e.g., 28.6139)
- `lng` (number): Longitude (e.g., 77.2090)
- `incident_type` (enum): "fraud_complaint" | "counterfeit_seizure"
- `ward` (string): Ward/Zone name
- `reported_at` (string): ISO 8601 timestamp

## currency-features.json
Array of reference features for Shield currency verification.
- `denomination` (string): e.g., "500"
- `expected_features` (array):
  - `feature` (string): e.g., "security_thread"
  - `description` (string): Description of how the authentic feature should appear.
