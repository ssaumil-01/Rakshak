# Project Context — RAKSHAK

*Living source of truth for what RAKSHAK is and where the build currently stands.
Update "Build Status" as you go throughout the 12 hours — don't let it go stale.*

## What This Is
RAKSHAK is an AI Digital Public Safety Command Centre for ET AI Hackathon 2026,
Problem Statement 6: "AI for Digital Public Safety: Defeating Counterfeiting, Fraud &
Digital Arrest Scams." It shifts fraud response from reactive (post-complaint) to
preventive (mid-conversation), and serves three stakeholders — citizens, officers, and
bank/shop staff — from one shared intelligence core, instead of three disconnected
point solutions.

## The Four Agents
- **Sentinel** — scam/digital-arrest call & message classifier. Text in, risk verdict out.
- **Nexus** — fraud network graph intelligence. Clusters linked accounts/devices/numbers
  into suspected fraud rings from the shared complaint data.
- **Atlas** — geospatial pattern intelligence. Plots complaint/seizure density as a
  heatmap for patrol/enforcement prioritisation.
- **Shield** — counterfeit currency checker. Photo in, RBI-security-feature verdict out
  (multimodal LLM vision — no custom model training required).

All four read from and write to the same seeded data core (DATA_SCHEMA.md), so a
citizen report submitted through Sentinel automatically becomes visible as a node in
Nexus and a point on Atlas — this shared core is the architectural point to defend
under judge questioning.

## The Three UI Surfaces
- **Citizen Fraud Shield** (Hero) — chat interface, multilingual, wraps Sentinel.
- **Officer Command Dashboard** (Supporting) — map (Atlas) + graph (Nexus) + live alert feed.
- **Currency Check** (Showcase) — photo upload wrapping Shield.

## MVP Tiering (full detail in MVP_SCOPE.md)
1. **Hero** — Sentinel + Citizen Fraud Shield. Must be flawless — this is what's demoed
   live with judge-typed input.
2. **Supporting** — Nexus + Atlas + Officer Dashboard. Must work, doesn't need to be
   pixel-perfect.
3. **Showcase** — Shield + Currency Check. One clean, reliable demo moment.

## 12-Hour Roadmap (reference — see PreBuild Checklist for full table)
- Hr 0–0.5: Kickoff, load context files, confirm scope lock
- Hr 0.5–3.5: Sentinel + Shield prompt implementation and testing
- Hr 3.5–7: Hero build — Citizen Fraud Shield wired end-to-end
- Hr 7–9: Supporting build — Nexus + Atlas + Officer Dashboard
- Hr 9–10: Showcase build — Shield + Currency Check
- Hr 10–11: Integration polish, explainability UI, multilingual pass
- Hr 11–11.5: Demo rehearsal + backup video recording
- Hr 11.5–12: Buffer, submission

## Judging Alignment (why we're building it this way)
- **Innovation / Business Impact** — reactive→preventive framing, ₹1,776cr fraud stat
  from 2024, three-stakeholder convergence platform.
- **Technical Excellence** — shared data core across four agents, one model reused
  across text and vision modalities, explainability/audit-trail layer on every verdict.
- **Scalability** — zero custom model training, multi-channel deployment story
  (bank apps / telecom SMS gateways / police dashboards).
- **UX** — chat-first, multilingual, judge-interactive live demo.

## Build Status
*(update this as the day progresses — one line per module: not started / in progress / verified)*
- [x] Phase 0: Environment Setup & Seed Data
- [x] Sentinel
- [x] Citizen Fraud Shield UI
- [x] Nexus
- [x] Atlas
- [x] Officer Dashboard UI
- [x] Shield
- [x] Currency Check UI
- [x] Explainability / audit-trail layer (Verified - via visual integration and live shared data core)
- [x] Multilingual pass (Verified - EN, HI, MR, GU fully integrated)
- [x] Phase 5: Integration & Polish (Verified)
- [x] Phase 6: Demo Readiness & Submission Packaging (Verified)

## Future Work (explicitly out of scope for this build — do not build these now)
- Real WhatsApp/IVR channel integration
- Real bank/telecom API integration
- Full 12-language coverage
- Trained (non-LLM) counterfeit detection model
