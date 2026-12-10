import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SCAN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isAmbiguous: {
      type: Type.BOOLEAN,
      description:
        'True if the image is too blurry, dark, cropped, or ambiguous to reliably identify the waste material.',
    },
    clarityMessage: {
      type: Type.STRING,
      description:
        'If isAmbiguous is true, explain clearly why and instruct the user to upload a sharper photo.',
    },
    objectName: {
      type: Type.STRING,
      description: 'Specific object name identified in the photo.',
    },
    materialType: {
      type: Type.STRING,
      description:
        'Primary material composition (e.g., PET #1 Plastic, Greasy Corrugated Cardboard, Lithium-ion Battery).',
    },
    wasteCategory: {
      type: Type.STRING,
      description:
        'Must be exactly one of: Wet/Organic, Dry/Recyclable, Plastic, Paper & Cardboard, Glass, Metal, E-Waste, Hazardous Waste',
    },
    classificationStatus: {
      type: Type.STRING,
      description:
        'Must be exactly one of: Recyclable, Non-Recyclable, Reusable, Special Handling Required',
    },
    disposalMethod: {
      type: Type.STRING,
      description: 'Recommended bin or collection stream and handling summary.',
    },
    preparationSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Ordered preparation steps (e.g., empty, rinse, dry, remove labels/caps).',
    },
    environmentalImpact: {
      type: Type.STRING,
      description: 'Concise factual summary of why proper sorting or recovery matters for this material.',
    },
    precautions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Safety or handling precautions (especially for glass, batteries, e-waste, or chemicals).',
    },
    contaminationWarning: {
      type: Type.STRING,
      description:
        'Warning about food/oil residue, mixed composites, or wishcycling risks if applicable.',
    },
    localRuleReminder: {
      type: Type.STRING,
      description:
        'Reminder to verify local municipal / MRF acceptance rules before placing in curbside recycling.',
    },
  },
  required: [
    'isAmbiguous',
    'clarityMessage',
    'objectName',
    'materialType',
    'wasteCategory',
    'classificationStatus',
    'disposalMethod',
    'preparationSteps',
    'environmentalImpact',
    'precautions',
    'contaminationWarning',
    'localRuleReminder',
  ],
};

const ECOBOT_SYSTEM_INSTRUCTION = `You are EcoBot, the AI Recycling Assistant for EcoSort.
Rules you must follow strictly:
1. Start directly with the answer—never open with repetitive greetings or filler (e.g., avoid "Hi there!", "Great question!", or "Sure, I can help").
2. Provide accurate, practical, step-by-step waste segregation and recycling guidance.
3. Never claim an item is universally recyclable without accounting for material type (e.g., resin code or multi-layer laminate), food/grease contamination, and local municipal collection rules.
4. For hazardous items (batteries, e-waste, CFL bulbs, chemicals, paints, expired medicines/sharps), always include a dedicated safety warning formatted as a Markdown blockquote starting with "> **Safety Warning:** ..." explaining what must never go into regular trash or curbside recycling.
5. Separate general material science guidance from local municipal rules (explicitly remind users to verify local municipal / MRF acceptance).
6. Never invent or fabricate real-world recycling centre street addresses, phone numbers, or local laws. If asked for a physical facility address, direct the user to EcoSort's Recycling Centre Locator or their official municipal solid waste portal.
7. Format responses cleanly in concise Markdown: use short ## or ### section headings (2–5 words), brief actionable bullet points ("- **Label:** short action") or numbered steps, and 1–2 sentence paragraphs so every reply is easy to scan.`;

const SCANNER_SYSTEM_INSTRUCTION = `You are EcoSort's multimodal waste classification engine.
Analyze the uploaded photo carefully and return structured JSON matching the schema.
Strict accuracy & safety rules:
1. If the photo is blurry, dark, obstructed, or does not clearly show an identifiable household/waste object, set isAmbiguous = true and ask the user to upload a clearer photo instead of guessing.
2. Never assume all plastics, soiled/greasy paper or cardboard, multi-layer chip bags, coffee cups, or mixed/broken glass are recyclable. Account for contamination (oil, food residue, adhesives) and composite layers.
3. For e-waste, batteries, medical items, or chemicals, classify as "E-Waste" or "Hazardous Waste" with status "Special Handling Required" and clear safety precautions.
4. Always include a localRuleReminder reminding the user to verify acceptance with their local municipal facility.`;

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

const ECOEXCHANGE_DRAFT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isAmbiguousOrProhibited: {
      type: Type.BOOLEAN,
      description:
        'True if the photo is blurry, too dark, unidentifiable, or shows hazardous/prohibited waste (such as batteries, chemicals, syringes, medical waste, leaking e-waste, or raw garbage) rather than a safe reusable household item.',
    },
    validationMessage: {
      type: Type.STRING,
      description:
        'If isAmbiguousOrProhibited is true, politely explain why and ask the user to upload a clearer photo of a safe, reusable household item.',
    },
    title: {
      type: Type.STRING,
      description:
        'Clear, catchy marketplace product title for EcoExchange (maximum 60 characters).',
    },
    category: {
      type: Type.STRING,
      description:
        'Must be exactly one of: Electronics, Furniture, Books, Clothing, Household Appliances, Toys',
    },
    condition: {
      type: Type.STRING,
      description: 'Must be exactly one of: Like New, Good, Fair',
    },
    conditionNotes: {
      type: Type.STRING,
      description:
        'Single honest sentence describing visible wear, finish quality, or missing parts observed in the photo.',
    },
    description: {
      type: Type.STRING,
      description:
        'Persuasive, honest 2-3 sentence marketplace description highlighting key features, dimensions or material cues, and the environmental impact of reusing this item.',
    },
    listingRecommendation: {
      type: Type.STRING,
      description: 'Must be exactly one of: Free Donation, Low-Cost Resale',
    },
    suggestedPrice: {
      type: Type.INTEGER,
      description:
        'Estimated fair secondhand price in whole USD if Low-Cost Resale (e.g. 5 to 60), or 0 if Free Donation.',
    },
    pricingOrImpactReason: {
      type: Type.STRING,
      description:
        'Brief explanation of suggested fair secondhand price range or community donation eco-benefit (presented as an AI estimate).',
    },
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Array of 3 to 5 concise searchable tags (e.g., Solid Wood, Space-Saving, Zero-Waste).',
    },
  },
  required: [
    'isAmbiguousOrProhibited',
    'validationMessage',
    'title',
    'category',
    'condition',
    'conditionNotes',
    'description',
    'listingRecommendation',
    'suggestedPrice',
    'pricingOrImpactReason',
    'tags',
  ],
};

const ECOEXCHANGE_COMPOSER_INSTRUCTION = `You are EcoSort's EcoExchange Listing Composer.
Analyze the uploaded photo of a household item and generate a structured, honest marketplace listing draft in JSON matching the schema.
Rules:
1. If the photo is blurry, dark, cropped beyond recognition, or shows hazardous/prohibited waste (loose batteries, paint/chemicals, medical items, raw food/trash, broken glass, visibly damaged/leaking electronics), set isAmbiguousOrProhibited = true and ask for a clearer photo of a safe reusable item instead of guessing.
2. Keep title <= 60 characters, natural and descriptive.
3. Match category strictly to one of: Electronics, Furniture, Books, Clothing, Household Appliances, Toys.
4. Match condition strictly to one of: Like New, Good, Fair, and write a factual 1-sentence conditionNotes describing visible quality or wear.
5. Write a persuasive yet honest 2-3 sentence description covering material/size cues and reuse eco-impact.
6. Recommend either Free Donation or Low-Cost Resale with an honest AI estimate in pricingOrImpactReason and 3-5 searchable tags.`;

function isTransientUnavailableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('"code":503') ||
    msg.includes('"code":429') ||
    msg.includes('"code":404') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('NOT_FOUND') ||
    msg.includes('high demand')
  );
}

function formatGeminiError(err: unknown, fallbackMessage: string): { status: number; message: string } {
  if (isTransientUnavailableError(err)) {
    return {
      status: 503,
      message: 'The AI service is temporarily busy due to high demand. Please wait a few seconds and try again.',
    };
  }
  const raw = err instanceof Error ? err.message : fallbackMessage;
  return {
    status: 500,
    message: raw.length > 220 ? fallbackMessage : raw,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Health & integration status endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    const geminiConfigured = Boolean(createGeminiClient());
    res.json({
      status: 'ok',
      mode: 'demo',
      geminiConfigured,
      firebaseConfigured: false,
      mapsConfigured: false,
    });
  });

  // Multimodal AI Waste Scanner endpoint
  app.post('/api/ai/scan', async (req: Request, res: Response) => {
    try {
      const ai = createGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to run live AI image analysis.',
          code: 'GEMINI_NOT_CONFIGURED',
        });
      }

      const { imageBase64, mimeType, notes } = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        notes?: unknown;
      };

      if (typeof imageBase64 !== 'string' || imageBase64.trim().length < 32) {
        return res.status(400).json({
          error: 'Please upload a valid waste image before scanning.',
        });
      }

      const normalizedMime =
        typeof mimeType === 'string' ? mimeType.toLowerCase().trim() : '';
      if (!ALLOWED_IMAGE_MIMES.has(normalizedMime)) {
        return res.status(400).json({
          error: 'Unsupported image format. Please upload a JPEG, PNG, or WebP photo.',
        });
      }

      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();
      if (!/^[A-Za-z0-9+/=]+$/.test(cleanBase64) || cleanBase64.length > 7_500_000) {
        return res.status(400).json({
          error: 'Invalid or oversized image payload (max 5 MB image).',
        });
      }

      const userNotes =
        typeof notes === 'string' && notes.trim()
          ? `Additional context from user: ${notes.trim().slice(0, 300)}`
          : 'Identify the waste item, material type, contamination state, and proper disposal steps.';

      const requestContents = {
        parts: [
          {
            inlineData: {
              mimeType: normalizedMime === 'image/jpg' ? 'image/jpeg' : normalizedMime,
              data: cleanBase64,
            },
          },
          { text: userNotes },
        ],
      };

      const requestConfig = {
        systemInstruction: SCANNER_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: SCAN_RESPONSE_SCHEMA,
      };

      let response;
      try {
        response = await ai.models.generateContent({
          model: PRIMARY_MODEL,
          contents: requestContents,
          config: requestConfig,
        });
      } catch (primaryErr) {
        if (!isTransientUnavailableError(primaryErr)) {
          throw primaryErr;
        }
        response = await ai.models.generateContent({
          model: FALLBACK_MODEL,
          contents: requestContents,
          config: requestConfig,
        });
      }

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'Gemini returned an empty response. Please try another photo.',
        });
      }

      const parsed = JSON.parse(rawText);
      return res.json({ result: parsed });
    } catch (err) {
      console.error('[/api/ai/scan] Error:', err instanceof Error ? err.message : err);
      const formatted = formatGeminiError(err, 'Failed to analyze waste image.');
      return res.status(formatted.status).json({
        error: formatted.message,
      });
    }
  });

  // Conversational EcoBot Assistant endpoint
  app.post('/api/ai/ecobot', async (req: Request, res: Response) => {
    try {
      const ai = createGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to chat with EcoBot.',
          code: 'GEMINI_NOT_CONFIGURED',
        });
      }

      const { messages } = req.body as {
        messages?: Array<{ role?: unknown; text?: unknown }>;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({
          error: 'Please enter a recycling question to ask EcoBot.',
        });
      }

      const sanitizedHistory = messages
        .slice(-14)
        .filter(
          (m) =>
            (m.role === 'user' || m.role === 'model') &&
            typeof m.text === 'string' &&
            m.text.trim().length > 0
        )
        .map((m) => ({
          role: m.role as 'user' | 'model',
          parts: [{ text: (m.text as string).trim().slice(0, 2000) }],
        }));

      if (sanitizedHistory.length === 0) {
        return res.status(400).json({
          error: 'No valid message text provided.',
        });
      }

      let response;
      try {
        response = await ai.models.generateContent({
          model: PRIMARY_MODEL,
          contents: sanitizedHistory,
          config: {
            systemInstruction: ECOBOT_SYSTEM_INSTRUCTION,
          },
        });
      } catch (primaryErr) {
        if (!isTransientUnavailableError(primaryErr)) {
          throw primaryErr;
        }
        response = await ai.models.generateContent({
          model: FALLBACK_MODEL,
          contents: sanitizedHistory,
          config: {
            systemInstruction: ECOBOT_SYSTEM_INSTRUCTION,
          },
        });
      }

      const reply = (response.text ?? '').trim();
      if (!reply) {
        return res.status(502).json({
          error: 'EcoBot returned an empty reply. Please try rephrasing your question.',
        });
      }

      return res.json({ reply });
    } catch (err) {
      console.error('[/api/ai/ecobot] Error:', err instanceof Error ? err.message : err);
      const formatted = formatGeminiError(err, 'Failed to reach EcoBot.');
      return res.status(formatted.status).json({
        error: formatted.message,
      });
    }
  });

  // Multimodal Automated EcoExchange Listing Composer endpoint
  app.post('/api/ai/ecoexchange-draft', async (req: Request, res: Response) => {
    try {
      const ai = createGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Use Demo Auto-Fill or add GEMINI_API_KEY in Settings > Secrets.',
          code: 'GEMINI_NOT_CONFIGURED',
        });
      }

      const { imageBase64, mimeType, notes } = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        notes?: unknown;
      };

      if (typeof imageBase64 !== 'string' || imageBase64.trim().length < 32) {
        return res.status(400).json({
          error: 'Please upload a photo of your reusable item first.',
        });
      }

      const normalizedMime =
        typeof mimeType === 'string' ? mimeType.toLowerCase().trim() : '';
      if (!ALLOWED_IMAGE_MIMES.has(normalizedMime)) {
        return res.status(400).json({
          error: 'Unsupported image format. Please upload a JPEG, PNG, or WebP photo.',
        });
      }

      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();
      if (!/^[A-Za-z0-9+/=]+$/.test(cleanBase64) || cleanBase64.length > 7_500_000) {
        return res.status(400).json({
          error: 'Invalid or oversized image payload (max 5 MB image).',
        });
      }

      const userPrompt =
        typeof notes === 'string' && notes.trim()
          ? `Analyze this reusable item photo for EcoExchange. User note: ${notes.trim().slice(0, 250)}`
          : 'Analyze this item photo and generate an honest EcoExchange reuse marketplace listing draft.';

      const requestContents = {
        parts: [
          {
            inlineData: {
              mimeType: normalizedMime === 'image/jpg' ? 'image/jpeg' : normalizedMime,
              data: cleanBase64,
            },
          },
          { text: userPrompt },
        ],
      };

      const requestConfig = {
        systemInstruction: ECOEXCHANGE_COMPOSER_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: ECOEXCHANGE_DRAFT_SCHEMA,
      };

      let response;
      try {
        response = await ai.models.generateContent({
          model: PRIMARY_MODEL,
          contents: requestContents,
          config: requestConfig,
        });
      } catch (primaryErr) {
        if (!isTransientUnavailableError(primaryErr)) {
          throw primaryErr;
        }
        response = await ai.models.generateContent({
          model: FALLBACK_MODEL,
          contents: requestContents,
          config: requestConfig,
        });
      }

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'Gemini returned an empty response. Please try another photo.',
        });
      }

      const parsed = JSON.parse(rawText);
      const validCategories = new Set([
        'Electronics',
        'Furniture',
        'Books',
        'Clothing',
        'Household Appliances',
        'Toys',
      ]);
      const validConditions = new Set(['Like New', 'Good', 'Fair']);

      const normalized = {
        isAmbiguousOrProhibited: Boolean(parsed.isAmbiguousOrProhibited),
        validationMessage: String(parsed.validationMessage ?? ''),
        title: String(parsed.title ?? '').trim().slice(0, 60),
        category: validCategories.has(parsed.category) ? parsed.category : 'Household Appliances',
        condition: validConditions.has(parsed.condition) ? parsed.condition : 'Good',
        conditionNotes: String(parsed.conditionNotes ?? '').trim(),
        description: String(parsed.description ?? '').trim(),
        listingRecommendation:
          parsed.listingRecommendation === 'Low-Cost Resale'
            ? 'Low-Cost Resale'
            : 'Free Donation',
        suggestedPrice:
          parsed.listingRecommendation === 'Low-Cost Resale'
            ? Math.max(1, Math.min(500, Math.round(Number(parsed.suggestedPrice) || 12)))
            : 0,
        pricingOrImpactReason: String(parsed.pricingOrImpactReason ?? '').trim(),
        tags: Array.isArray(parsed.tags)
          ? parsed.tags.map((t: unknown) => String(t).trim()).filter(Boolean).slice(0, 5)
          : ['Reuse', 'Zero-Waste', 'Community'],
      };

      return res.json({ draft: normalized });
    } catch (err) {
      console.error('[/api/ai/ecoexchange-draft] Error:', err instanceof Error ? err.message : err);
      const formatted = formatGeminiError(err, 'Failed to generate listing draft.');
      return res.status(formatted.status).json({
        error: formatted.message,
      });
    }
  });

  // Vite dev middleware or static production serving
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EcoSort server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
