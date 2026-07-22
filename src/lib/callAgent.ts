// Note: Ensure VITE_GEMINI_API_KEY is set in .env
const getApiKey = () => {
  return import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.GEMINI_API_KEY || import.meta.env.VITE_API_KEY;
};
const apiKey = getApiKey();

// Browser-compatible callAgent without Node.js dependencies
export async function callAgent(
  systemInstruction: string,
  prompt: string,
  mediaOptions?: { mimeType: string; data: string },
  isChat?: boolean
): Promise<any> {
  // Only use mock if no real API key is available
  const hasApiKey = !!apiKey;
  const isMock = !hasApiKey;

  if (isMock) {
    if (isChat) {
      await new Promise(r => setTimeout(r, 1000));
      return "To stay safe from digital threats, never share OTPs, passwords, or click on suspicious links. If you suspect fraud, immediately call 1930 (National Cyber Crime Helpline). What else would you like to know?";
    }
    
    if (systemInstruction.includes("Sentinel")) {
      await new Promise(r => setTimeout(r, 1500));

      const lower = prompt.toLowerCase();

      // High-confidence scam patterns
      const highRiskKeywords = [
        'otp', 'one time password', 'send otp', 'share otp', 'give otp',
        'digital arrest', 'cyber arrest', 'cbi', 'ed enforcement', 'customs department',
        'narcotics', 'money laundering', 'arrest warrant', 'fake police', 'impersonating',
        'transfer money', 'transfer funds', 'send money immediately', 'pay fine', 'pay penalty',
        'aadhaar linked to crime', 'parcel seized', 'package detained',
        'do not tell anyone', 'dont tell family', 'stay on call', 'do not disconnect',
        'screen share', 'remote access', 'anydesk', 'teamviewer',
        'bank account frozen', 'account blocked', 'account suspended',
        'investment return', 'double your money', 'crypto profit',
      ];

      // Moderate suspicion patterns
      const mediumRiskKeywords = [
        'suspicious call', 'suspicious message', 'asking for otp', 'asking for money',
        'police call', 'government call', 'rbi call', 'bank call asking',
        'won a prize', 'lottery winner', 'job offer abroad', 'refund from amazon',
        'kyc verification', 'kyc update urgently', 'account will be blocked',
        'link your aadhaar', 'verify your pan',
        'urgent', 'immediately', 'within 2 hours', 'within 24 hours',
        'delhi police', 'blocked', 'fedex', 'dhl parcel',
      ];

      const matchedHigh = highRiskKeywords.filter(k => lower.includes(k));
      const matchedMedium = mediumRiskKeywords.filter(k => lower.includes(k));

      if (matchedHigh.length > 0) {
        const patterns = matchedHigh.slice(0, 3).map(k => {
          if (['otp','one time password','send otp','share otp','give otp'].includes(k)) return 'OTP demand — classic credential theft';
          if (['cbi','ed enforcement','customs department','narcotics'].includes(k)) return 'Claimed government authority';
          if (['digital arrest','cyber arrest','arrest warrant'].includes(k)) return 'Digital/cyber arrest threat';
          if (k.includes('transfer') || k.includes('send money') || k.includes('pay')) return 'Payment demand under threat';
          if (['do not tell anyone','dont tell family','stay on call'].includes(k)) return 'Isolation tactic';
          if (['screen share','remote access','anydesk','teamviewer'].includes(k)) return 'Remote device access request';
          return k;
        });
        return {
          risk_score: 88 + Math.floor(Math.random() * 8),
          verdict: 'likely_scam',
          triggered_patterns: [...new Set(patterns)],
          reasoning: 'This is a well-known scam pattern. Legitimate authorities — police, CBI, RBI, courts — never demand OTPs, remote access, or payments over phone or video calls. You are not legally obligated to comply with such demands.',
          recommended_action: 'Hang up immediately. Do NOT share any OTP, bank details, or allow screen access. Report to cybercrime helpline 1930.'
        };
      }

      if (matchedMedium.length > 0) {
        return {
          risk_score: 55 + Math.min(matchedMedium.length * 8, 30),
          verdict: 'possibly_suspicious',
          triggered_patterns: matchedMedium.slice(0, 3).map(k => `Suspicious indicator: "${k}"`),
          reasoning: 'This message contains patterns commonly seen in fraud attempts. Even if the caller sounds official, real government agencies do not contact people this way.',
          recommended_action: 'Do not share any personal information. Independently verify by calling the official number of the mentioned organisation.'
        };
      }

      return {
        risk_score: 12,
        verdict: 'likely_legitimate',
        triggered_patterns: [],
        reasoning: 'No suspicious patterns detected in this message. It appears to be a normal communication.',
        recommended_action: 'Stay alert. If anything feels wrong, trust your instincts and do not share sensitive information.'
      };
    }
  }
  // Real Gemini API call
  try {
    const contents: any[] = [{ role: 'user', parts: [{ text: prompt }] }];
    if (mediaOptions) {
      contents[0].parts.unshift({ inlineData: { mimeType: mediaOptions.mimeType, data: mediaOptions.data } });
    }

    const reqBody: any = {
      contents,
      systemInstruction: { parts: [{ text: systemInstruction }] },
    };
    
    if (!isChat) {
      reqBody.generationConfig = { responseMimeType: 'application/json' };
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reqBody)
    });

    if (!response.ok) {
      throw new Error('API Error: ' + response.status);
    }

    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text;
    
    if (isChat) return text;
    
    try {
      return JSON.parse(text);
    } catch (e) {
      let cleanText = text.replace(/```json\n/g, '').replace(/\n```/g, '').trim();
      if (cleanText.startsWith('```')) cleanText = cleanText.substring(3).trim();
      if (cleanText.endsWith('```')) cleanText = cleanText.substring(0, cleanText.length - 3).trim();
      return JSON.parse(cleanText);
    }
  } catch (err) {
    console.warn('[callAgent] Real API failed, falling back to smart mock:', err);
    
    if (isChat) {
      return "To stay safe from digital threats, never share OTPs, passwords, or click on suspicious links. If you suspect fraud, immediately call 1930 (National Cyber Crime Helpline). What else would you like to know?";
    }

    // Re-run through mock logic for Sentinel fallback
    if (systemInstruction.includes('Sentinel')) {
      const lower = prompt.toLowerCase();
      const highRiskKeywords = ['otp','one time password','digital arrest','cyber arrest','cbi','ed enforcement','arrest warrant','transfer money','transfer funds','pay fine','pay penalty','do not tell anyone','stay on call','screen share','remote access','bank account frozen','account blocked'];
      const mediumRiskKeywords = ['suspicious call','suspicious message','asking for otp','police call','government call','rbi call','won a prize','lottery winner','kyc verification','urgent','immediately','delhi police','blocked','fedex', 'bank details', 'unknown person', 'account details'];
      const matchedHigh = highRiskKeywords.filter(k => lower.includes(k));
      const matchedMedium = mediumRiskKeywords.filter(k => lower.includes(k));
      if (matchedHigh.length > 0) {
        return { risk_score: 91, verdict: 'likely_scam', triggered_patterns: ['OTP demand — classic credential theft'], reasoning: 'This is a well-known scam pattern. Legitimate authorities never demand OTPs or payments over phone/video calls.', recommended_action: 'Hang up immediately. Report to cybercrime helpline 1930.' };
      }
      if (matchedMedium.length > 0) {
        return { risk_score: 65, verdict: 'possibly_suspicious', triggered_patterns: ['Suspicious communication pattern'], reasoning: 'This message contains patterns commonly seen in fraud attempts.', recommended_action: 'Do not share any personal information. Verify independently.' };
      }
    }
    return { error: true, message: 'Service temporarily unavailable.' };
  }
}
