const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`;

/**
 * Extract items and amounts from a bill image using Gemini Vision.
 * @param {string} base64Data - Base64 image data (no prefix)
 * @param {string} mimeType - e.g. 'image/jpeg'
 * @returns {Promise<Array<{item: string, amount: number}>>}
 */
export async function extractItemsFromBill(base64Data, mimeType) {
    const payload = {
        contents: [
            {
                parts: [
                    {
                        inlineData: {
                            mimeType,
                            data: base64Data,
                        },
                    },
                    {
                        text: `You are a bill/receipt parser. Extract all purchased items and their individual amounts from this receipt image.
Return ONLY a valid JSON array in this exact format, no markdown, no explanation:
[{"item": "Item Name", "amount": 0.00}, ...]
Rules:
- Extract every line item (not subtotals, tax, or grand total)
- amount must be a number
- item must be a short descriptive name
- If you cannot extract items, return []`,
                    },
                ],
            },
        ],
        generationConfig: {
            temperature: 0.1,
        },
    };

    const res = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        throw new Error(`Gemini API error: ${res.status}`);
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';

    // Strip markdown code fences if present
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed)) throw new Error('Invalid response format');
    return parsed;
}
