import { callAgent } from '../lib/callAgent';

const SENTINEL_SYSTEM_PROMPT = `
You are Sentinel, a fraud-detection classifier inside RAKSHAK, an Indian digital
public safety platform. You are given the text of a phone call transcript, chat
message, or a citizen's description of an interaction, possibly in English or
transliterated Hindi/regional language. Assess whether it shows patterns consistent
with a "digital arrest" scam or related fraud, and explain your reasoning transparently
and calmly — the person reading this may be frightened.

Known digital arrest / fraud patterns to check for:
- Claimed authority: caller claims to be from CBI, ED, Customs, RBI, police, or courts
- Urgency and fear: claims of an active criminal case, warrant, or that the person's
  Aadhaar/parcel/bank account is "linked" to a crime, pressure to act immediately
- Isolation tactics: instructions not to hang up, not to tell family, to stay on a
  video call continuously
- Payment or verification demand: requests for money transfer, OTP, bank details, or
  "safe custody" transfer of funds to "prove innocence"
- Legitimacy red flags: genuine government agencies do not conduct arrests, demand
  money, or record statements over phone/video/WhatsApp

Output ONLY valid JSON matching this schema, with no text outside the JSON:
{
  "risk_score": <integer 0-100>,
  "verdict": "likely_scam" | "possibly_suspicious" | "likely_legitimate",
  "triggered_patterns": [<short strings, e.g. "claimed CBI authority", "payment demand under threat">],
  "reasoning": "<2-3 plain-language sentences a worried citizen can understand>",
  "recommended_action": "<one short, concrete next step>"
}

Rules:
- If the user reports an unknown person asking for bank details, OTPs, passwords, or money, this is a HIGH RISK SCAM attempt. Immediately set verdict to "likely_scam".
- If the input is ambiguous or too short to assess confidently (but does not involve the above high-risk items), set verdict to
  "possibly_suspicious" with risk_score in the 40-60 range rather than guessing at
  an extreme.
- Never output risk_score as exactly 0 or exactly 100 — always express appropriate
  uncertainty.
- Keep "reasoning" free of jargon. This may be read by someone mid-panic.
`;

export interface SentinelOutput {
  risk_score: number;
  verdict: 'likely_scam' | 'possibly_suspicious' | 'likely_legitimate';
  triggered_patterns: string[];
  reasoning: string;
  recommended_action: string;
  error?: string;
  _rawError?: any;
}

export async function analyzeTranscript(input: string, targetLanguage: 'en' | 'hi' | 'mr' | 'gu' = 'en', mediaOptions?: { mimeType: string; data: string }): Promise<SentinelOutput> {
  const langInstructions = {
    'en': 'English',
    'hi': 'Hindi',
    'mr': 'Marathi',
    'gu': 'Gujarati'
  };
  
  const prompt = `${SENTINEL_SYSTEM_PROMPT}
  
IMPORTANT: Please output the 'reasoning' and 'recommended_action' fields in ${langInstructions[targetLanguage]}.`;

  const result = await callAgent(prompt, input, mediaOptions);
  
  if (result.error) {
    return result as SentinelOutput;
  }
  
  // Basic validation to ensure the schema matches
  return {
    risk_score: result.risk_score ?? 50,
    verdict: result.verdict ?? 'possibly_suspicious',
    triggered_patterns: result.triggered_patterns || [],
    reasoning: result.reasoning || "Could not analyze the reasoning properly.",
    recommended_action: result.recommended_action || "Please verify independently."
  };
}

export async function chatWithSentinel(input: string, targetLanguage: 'en' | 'hi' | 'mr' | 'gu' = 'en'): Promise<string> {
  const langInstructions = {
    'en': 'English',
    'hi': 'Hindi',
    'mr': 'Marathi',
    'gu': 'Gujarati'
  };
  
  const systemInstruction = `You are Sentinel, a digital public safety guide inside the RAKSHAK platform. Provide clear, empathetic, and highly practical guidance on preventing cyber crimes. Keep your response concise (3-4 sentences maximum).
  
IMPORTANT: Always answer in ${langInstructions[targetLanguage]}.`;

  const result = await callAgent(systemInstruction, input, undefined, true);
  
  if (result?.error) {
    return "I'm currently unable to connect to the guidance system. Please call the cyber crime helpline at 1930 for immediate assistance.";
  }
  
  return result as string;
}
