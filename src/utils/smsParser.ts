// SMS Parser for Mobile Money transactions in Uganda
// Supports MTN Mobile Money and Airtel Money

export interface ParsedSMS {
  amount: number;
  type: 'received' | 'sent' | 'airtime' | 'unknown';
  recipient?: string;
  reference?: string;
  balance?: number;
  date: string;
  provider: 'mtn' | 'airtel' | 'unknown';
}

export const parseMobileMoneySMS = (smsText: string): ParsedSMS | null => {
  const text = smsText.toLowerCase().trim();

  // MTN Mobile Money patterns
  const mtnReceivedPatterns = [
    /you have received (?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?) from (.+?)(?:\s+on)?(?:\s*\d{1,2}\/\d{1,2}\/\d{2,4})?(?:\s+at\s+\d{1,2}:\d{2})?\.?\s*your balance is (?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
    /received (?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?) from (.+?)\.?\s*balance:?\s*(?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
  ];

  const mtnSentPatterns = [
    /you have sent (?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?) to (.+?)(?:\s+on)?(?:\s*\d{1,2}\/\d{1,2}\/\d{2,4})?(?:\s+at\s+\d{1,2}:\d{2})?\.?\s*your balance is (?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
    /sent (?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?) to (.+?)\.?\s*balance:?\s*(?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
  ];

  const mtnAirtimePatterns = [
    /you have bought airtime of (?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?)(?:\s+for)?(?:\s*\d+)?\.?\s*your balance is (?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
  ];

  // Airtel Money patterns
  const airtelReceivedPatterns = [
    /you have received (?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?) from (.+?)\.?\s*balance:?\s*(?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
  ];

  const airtelSentPatterns = [
    /you have sent (?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?) to (.+?)\.?\s*balance:?\s*(?:ugx\s*)?(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
  ];

  // Helper function to clean amount strings
  const cleanAmount = (amountStr: string): number => {
    return parseFloat(amountStr.replace(/,/g, ''));
  };

  // Check MTN patterns
  if (text.includes('mtn') || text.includes('mobile money')) {
    // Received money
    for (const pattern of mtnReceivedPatterns) {
      const match = smsText.match(pattern);
      if (match) {
        return {
          amount: cleanAmount(match[1]),
          type: 'received',
          recipient: match[2].trim(),
          balance: match[3] ? cleanAmount(match[3]) : undefined,
          date: new Date().toISOString().split('T')[0],
          provider: 'mtn'
        };
      }
    }

    // Sent money
    for (const pattern of mtnSentPatterns) {
      const match = smsText.match(pattern);
      if (match) {
        return {
          amount: cleanAmount(match[1]),
          type: 'sent',
          recipient: match[2].trim(),
          balance: match[3] ? cleanAmount(match[3]) : undefined,
          date: new Date().toISOString().split('T')[0],
          provider: 'mtn'
        };
      }
    }

    // Airtime
    for (const pattern of mtnAirtimePatterns) {
      const match = smsText.match(pattern);
      if (match) {
        return {
          amount: cleanAmount(match[1]),
          type: 'airtime',
          balance: match[2] ? cleanAmount(match[2]) : undefined,
          date: new Date().toISOString().split('T')[0],
          provider: 'mtn'
        };
      }
    }
  }

  // Check Airtel patterns
  if (text.includes('airtel') || text.includes('airtel money')) {
    // Received money
    for (const pattern of airtelReceivedPatterns) {
      const match = smsText.match(pattern);
      if (match) {
        return {
          amount: cleanAmount(match[1]),
          type: 'received',
          recipient: match[2].trim(),
          balance: match[3] ? cleanAmount(match[3]) : undefined,
          date: new Date().toISOString().split('T')[0],
          provider: 'airtel'
        };
      }
    }

    // Sent money
    for (const pattern of airtelSentPatterns) {
      const match = smsText.match(pattern);
      if (match) {
        return {
          amount: cleanAmount(match[1]),
          type: 'sent',
          recipient: match[2].trim(),
          balance: match[3] ? cleanAmount(match[3]) : undefined,
          date: new Date().toISOString().split('T')[0],
          provider: 'airtel'
        };
      }
    }
  }

  return null;
};

export const getSMSParserInstructions = (): string => {
  return `Paste your mobile money SMS here. We support:

MTN Mobile Money:
• "You have received UGX 50,000 from JOHN DOE. Your balance is UGX 150,000"
• "You have sent UGX 25,000 to JANE SMITH. Your balance is UGX 125,000"

Airtel Money:
• "You have received UGX 30,000 from BOB. Balance: UGX 180,000"
• "You have sent UGX 15,000 to ALICE. Balance: UGX 165,000"

The app will automatically extract the transaction details.`;
};