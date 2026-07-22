# RAKSHAK: AI Digital Public Safety Command Centre

**RAKSHAK** shifts fraud response from reactive (after a citizen files a complaint) to preventive (catching a scam mid-conversation). It orchestrates a unified defense against counterfeiting, fraud, and digital arrest scams using a shared data core and specialized AI agents.

## Architecture

RAKSHAK serves THREE stakeholders through FOUR specialized agents, all orchestrated by the Command Core:

1. **Sentinel**: A scam and "digital-arrest" call/message classifier, integrated into the **Citizen Fraud Shield** surface.
2. **Nexus**: Entity network graph intelligence mapping interconnected fraud nodes, available on the **Officer Command Dashboard**.
3. **Atlas**: Geospatial pattern intelligence for regional hotspot analysis, available on the **Officer Command Dashboard**.
4. **Shield**: Counterfeit currency vision verification AI, available via the **Currency Check** surface.

*Note: All intelligence runs via prompting Gemini against seeded local JSON data (no real backend databases or custom model training are used, keeping the app purely local/stateless for demonstration).*

## How to Run

### Prerequisites
- Node.js (v18 or higher)
- A Gemini API Key (Gemini 2.0 Flash)

### Setup
1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Configure your Environment Variables:
   Create a `.env` file in the root directory and add your Gemini API Key:
   ```env
   VITE_GEMINI_API_KEY="your_api_key_here"
   ```

3. Start the Development Server:
   ```bash
   npm run dev
   ```

4. Access the Application:
   Navigate to `http://localhost:5173` in your browser. You will be greeted by the Welcome Portal where you can role-play as either a Citizen (accessing the Fraud Shield) or an Officer (accessing the Command Core).

### Production Build
To create a production-ready build:
```bash
npm run build
```
