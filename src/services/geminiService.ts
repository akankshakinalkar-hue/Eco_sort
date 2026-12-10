import { GoogleGenAI, Type } from '@google/genai';
import {
  EcoExchangeDraftResult,
  ScanAnalysisResult,
} from '../types/ecosort';

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

export const OFFLINE_MODE_BADGE =
  'Offline Eco-Guide Mode (Connect Gemini API Key for live custom AI)';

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

const ECOEXCHANGE_COMPOSER_INSTRUCTION = `You are EcoSort's EcoExchange Listing Composer.
Analyze the uploaded photo of a household item and generate a structured, honest marketplace listing draft in JSON matching the schema.
Rules:
1. If the photo is blurry, dark, cropped beyond recognition, or shows hazardous/prohibited waste (loose batteries, paint/chemicals, medical items, raw food/trash, broken glass, visibly damaged/leaking electronics), set isAmbiguousOrProhibited = true and ask for a clearer photo of a safe reusable item instead of guessing.
2. Keep title <= 60 characters, natural and descriptive.
3. Match category strictly to one of: Electronics, Furniture, Books, Clothing, Household Appliances, Toys.
4. Match condition strictly to one of: Like New, Good, Fair, and write a factual 1-sentence conditionNotes describing visible quality or wear.
5. Write a persuasive yet honest 2-3 sentence description covering material/size cues and reuse eco-impact.
6. Recommend either Free Donation or Low-Cost Resale with an honest AI estimate in pricingOrImpactReason and 3-5 searchable tags.`;

export function getClientGeminiApiKey(): string {
  const viteEnv = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  ).env;
  const fromVite = viteEnv?.VITE_GEMINI_API_KEY?.trim() ?? '';
  if (fromVite && fromVite !== 'MY_GEMINI_API_KEY') {
    return fromVite;
  }
  const procEnv =
    typeof process !== 'undefined'
      ? (process as unknown as { env?: Record<string, string | undefined> }).env
      : undefined;
  const fromProc = procEnv?.GEMINI_API_KEY?.trim() ?? '';
  if (fromProc && fromProc !== 'MY_GEMINI_API_KEY') {
    return fromProc;
  }
  return '';
}

export function hasClientGeminiKey(): boolean {
  return Boolean(getClientGeminiApiKey());
}

function createDirectClient(): GoogleGenAI | null {
  const apiKey = getClientGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

async function safeFetchJson(
  url: string,
  payload: unknown
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false }> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return { ok: false };
    }
    const data = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      return { ok: false };
    }
    return { ok: true, data };
  } catch {
    return { ok: false };
  }
}

async function generateWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: unknown;
    config: Record<string, unknown>;
  }
): Promise<string> {
  try {
    const res = await ai.models.generateContent({
      model: PRIMARY_MODEL,
      contents: params.contents as never,
      config: params.config as never,
    });
    return (res.text ?? '').trim();
  } catch {
    const fallbackRes = await ai.models.generateContent({
      model: FALLBACK_MODEL,
      contents: params.contents as never,
      config: params.config as never,
    });
    return (fallbackRes.text ?? '').trim();
  }
}

// ---------- Built-in Intelligent Offline EcoBot Knowledge Responder ----------

export function buildOfflineEcoBotReply(query: string): string {
  const q = query.toLowerCase();

  if (q.includes('pizza') || q.includes('greasy') || q.includes('cardboard')) {
    return `### Pizza Box Sorting Rule

Pizza boxes split into two streams depending on grease and food contact:

- **Clean Top Lid:** Tear off the unstained lid and place it in **Paper & Cardboard (Dry Recycling)**.
- **Greasy or Cheesy Base:** Food oils spoil clean paper pulp bales. Place soiled cardboard in **Wet / Compostable Organics** (or general trash if your municipality does not compost food-soiled paper).
- **Liner & Leftovers:** Empty crusts and foil/wax liners before sorting.

### Municipal Reminder
Confirm whether your local Material Recovery Facility (MRF) accepts lightly stained pizza boxes before tossing the bottom half into curbside recycling.`;
  }

  if (
    q.includes('battery') ||
    q.includes('batteries') ||
    q.includes('lithium') ||
    q.includes('cell')
  ) {
    return `### Safe Battery Disposal

> **Safety Warning:** Never place batteries in regular household trash or curbside recycling bins—crushed lithium-ion or 9V cells can spark fires inside collection trucks and sorting plants.

1. **Tape the Terminals:** Cover exposed metal ends of lithium-ion, button, and 9V batteries with clear packing or electrical tape to prevent short-circuits.
2. **Keep Cool & Intact:** Store spent batteries in a dry, non-metal container away from heat and moisture.
3. **Use Certified Drop-Offs:** Bring them to an **E-Waste / Battery Take-Back Kiosk**, electronics retailer, or use EcoSort's **Recycling Centre Locator** to find an approved drop-off stream.

### Local Verification
Check local municipal hazardous-waste schedules for household alkaline vs. rechargeable battery rules in your area.`;
  }

  if (
    q.includes('kitchen') ||
    q.includes('wet') ||
    q.includes('compost') ||
    q.includes('food') ||
    q.includes('peel') ||
    q.includes('organic')
  ) {
    return `### Kitchen & Wet Waste Segregation

Keep organic scraps strictly separate from dry recyclables so paper and plastics stay clean and recoverable:

- **What Belongs Here:** Fruit and vegetable peels, coffee grounds, tea leaves, eggshells, cooked leftovers, and wilted flowers.
- **Drain Excess Liquid:** Tip out soups, oils, and sauces before placing scraps in a lined or breathable **Wet / Organic** caddy.
- **Keep Out Non-Organics:** Never mix plastic produce stickers, foil packets, tea-bag staples, or pet waste into home compost.

### Backyard Composting Tip
Balance moist kitchen scraps (**greens**) with shredded dry leaves or plain uncoated cardboard (**browns**) at roughly a 1:2 ratio to prevent odors.`;
  }

  if (
    q.includes('medicine') ||
    q.includes('pill') ||
    q.includes('pharma') ||
    q.includes('expired') ||
    q.includes('syringe') ||
    q.includes('sharp') ||
    q.includes('medical')
  ) {
    return `### Expired Medicines & Medical Waste

> **Safety Warning:** Never flush unused medications down toilets or sinks, and never place loose needles or sharps in household trash or curbside recycling bins.

- **Expired Pills & Liquids:** Use a licensed **Pharmacy Take-Back Kiosk** or municipal household hazardous waste event. Remove or scratch out personal prescription details on empty outer bottles before recycling clean plastic vials (where accepted).
- **Sharps & Syringes:** Place immediately in a sealed, puncture-resistant sharps container (or heavy-duty laundry detergent jug clearly labeled "Sharps — Do Not Recycle").
- **Follow Local Health Rules:** Check your municipal sanitation portal for approved medical drop-off sites.`;
  }

  if (
    q.includes('plastic') ||
    q.includes('bottle') ||
    q.includes('resin') ||
    q.includes('pet') ||
    q.includes('hdpe') ||
    q.includes('wrapper') ||
    q.includes('chip bag')
  ) {
    return `### Plastic Packaging & Resin Codes

Not every plastic with a chasing-arrows triangle is curbside recyclable—check the **resin code** and format:

- **Widely Accepted (#1 PET & #2 HDPE):** Clear drink bottles, milk jugs, and detergent bottles belong in **Dry / Plastic Recycling**. Empty, rinse lightly, and air-dry.
- **Check Local Rules (#5 PP):** Yogurt tubs and takeout containers are accepted by many MRFs once clean, though black plastics often fail optical sorters.
- **Exclude Flexible Films & Laminates (#3, #6, #7):** Multi-layer chip bags, candy wrappers, and foam trays clog sorting machinery—place in general waste or dedicated retail film drop-offs.

### Prep Step
Leave plastic caps twisted onto clean bottles if your local program accepts attached caps so small lids aren't lost on sorting screens.`;
  }

  if (
    q.includes('e-waste') ||
    q.includes('ewaste') ||
    q.includes('phone') ||
    q.includes('laptop') ||
    q.includes('charger') ||
    q.includes('bulb') ||
    q.includes('cfl') ||
    q.includes('electronic')
  ) {
    return `### E-Waste & Hazardous Electronics

> **Safety Warning:** Never dispose of electronics, power banks, or mercury-containing CFL/fluorescent bulbs in curbside trash or recycling bins.

1. **Wipe Personal Data:** Back up and factory-reset phones, tablets, or laptops before drop-off.
2. **Keep Devices Intact:** Do not dismantle screens, batteries, or CFL glass tubes at home.
3. **Reuse or Drop Off:** Working gadgets can be donated on **EcoExchange**; broken electronics go to a certified E-Waste facility via EcoSort's **Recycling Centre Locator** or a booked **E-Waste Pickup**.`;
  }

  if (
    q.includes('glass') ||
    q.includes('jar') ||
    q.includes('aluminum') ||
    q.includes('foil') ||
    q.includes('can') ||
    q.includes('metal')
  ) {
    return `### Glass & Metal Preparation

- **Food Jars & Cans:** Empty and give a quick rinse so food residue doesn't attract pests or spoil paper bales.
- **Aluminum Foil:** Wipe clean and scrunch loose foil into a **golf-ball-sized ball** before recycling so flat sheets aren't misrouted as paper.
- **Exclusions:** Never put heat-resistant bakeware (Pyrex), ceramic mugs, window glass, or mirrors into glass bottle recycling—their melting temperatures differ.`;
  }

  return `### General Waste Segregation Guide

Use this three-step check before placing any household item into a bin:

1. **Identify the Primary Material:** Separate **Wet/Organic** food scraps from **Dry Recyclables** (clean paper, #1/#2 plastics, aluminum cans, glass bottles) and **Special Handling** items (e-waste, batteries, chemicals).
2. **Check Contamination:** Rinse food residue and drain liquids—greasy paper and wet cardboard belong out of dry paper recycling.
3. **Verify Local Municipal Rules:** Curbside acceptance varies by city MRF. Use EcoSort's **AI Waste Scanner** for item-specific checks or the **Recycling Centre Locator** for drop-off streams.

> **Safety Warning:** Keep lithium-ion batteries, electronics, pressurized cans, and medical sharps completely out of household trash and curbside bins.`;
}

// ---------- Built-in Offline Waste Scanner Fallback ----------

function buildOfflineScanFallback(
  notes: string,
  _mimeType: string
): ScanAnalysisResult {
  const n = notes.toLowerCase();

  if (n.includes('battery') || n.includes('lithium') || n.includes('cell')) {
    return {
      isAmbiguous: false,
      clarityMessage: '',
      objectName: 'Household / Lithium Battery Pack',
      materialType: 'Electrochemical Cell (Hazardous Metals & Electrolyte)',
      wasteCategory: 'Hazardous Waste',
      classificationStatus: 'Special Handling Required',
      disposalMethod:
        'Route to a certified Battery / E-Waste drop-off kiosk or book an EcoSort Hazardous/E-Waste pickup.',
      preparationSteps: [
        'Keep the battery completely intact—never puncture or crush.',
        'Cover exposed terminals with clear packing or electrical tape.',
        'Store in a cool, dry container until drop-off.',
      ],
      environmentalImpact:
        'Recovering cobalt, lithium, and nickel prevents soil contamination and eliminates collection-truck fire hazards.',
      precautions: [
        'Never place batteries in regular trash or curbside recycling bins.',
      ],
      contaminationWarning:
        'Damaged or swollen cells can ignite when compressed in waste compactors.',
      localRuleReminder:
        'Offline Eco-Guide estimate: verify your local municipal e-waste or battery drop-off centre via the Locator.',
    };
  }

  if (
    n.includes('laptop') ||
    n.includes('phone') ||
    n.includes('tv') ||
    n.includes('monitor') ||
    n.includes('keyboard') ||
    n.includes('mouse') ||
    n.includes('electronic')
  ) {
    return {
      isAmbiguous: false,
      clarityMessage: '',
      objectName: 'Electronic Device / Accessory',
      materialType: 'Mixed Circuit Boards, Metals & Plastics',
      wasteCategory: 'E-Waste',
      classificationStatus: 'Special Handling Required',
      disposalMethod:
        'Drop off at an authorized E-Waste collection centre or book an EcoSort E-Waste pickup (donate via EcoExchange if still working).',
      preparationSteps: [
        'Back up personal data and perform a factory reset if applicable.',
        'Bundle detached power cables neatly with the device.',
        'Keep internal batteries installed unless swollen.',
      ],
      environmentalImpact:
        'Responsible e-waste dismantling recovers copper, gold, and aluminum while isolating lead and brominated flame retardants.',
      precautions: [
        'Never toss electronics into standard curbside recycling or landfill bins.',
      ],
      contaminationWarning:
        'Cracked screens and internal lithium batteries require specialized hazardous handling.',
      localRuleReminder:
        'Offline Eco-Guide estimate: check EcoSort’s Recycling Centre Locator for E-Waste certified hubs.',
    };
  }

  if (n.includes('pizza') || n.includes('cardboard') || n.includes('book') || n.includes('paper')) {
    return {
      isAmbiguous: false,
      clarityMessage: '',
      objectName: 'Paper / Cardboard Packaging',
      materialType: 'Corrugated Fiberboard / Paper',
      wasteCategory: 'Paper & Cardboard',
      classificationStatus: 'Recyclable',
      disposalMethod:
        'Flatten clean, dry cardboard and place in Paper & Cardboard (Dry Recycling). Compost or discard greasy sections separately.',
      preparationSteps: [
        'Remove tape, plastic film windows, and food liners.',
        'Tear away any oil-soaked or food-stained areas.',
        'Flatten boxes to save space in the dry recycling bin.',
      ],
      environmentalImpact:
        'Recycling dry cardboard saves up to 24% of the energy needed for virgin pulp and reduces methane from landfilled paper.',
      precautions: [
        'Keep paper bone-dry—moisture and cooking oil ruin recyclability.',
      ],
      contaminationWarning:
        'Greasy food residue contaminates clean fiber bales and triggers MRF rejection.',
      localRuleReminder:
        'Offline Eco-Guide estimate: verify local MRF rules for waxed or food-soiled paper.',
    };
  }

  if (n.includes('glass') || n.includes('wine') || n.includes('jar')) {
    return {
      isAmbiguous: false,
      clarityMessage: '',
      objectName: 'Glass Bottle / Food Jar',
      materialType: 'Soda-Lime Container Glass',
      wasteCategory: 'Glass',
      classificationStatus: 'Recyclable',
      disposalMethod:
        'Empty and rinse clean, then place in Glass / Dry Recycling (or local glass drop-off bank).',
      preparationSteps: [
        'Empty all liquids or food residue and rinse lightly.',
        'Remove metal lids and recycle lids separately.',
        'Handle carefully so glass does not shatter in sorting bins.',
      ],
      environmentalImpact:
        'Container glass can be melted and recycled endlessly without losing structural purity.',
      precautions: [
        'Do not mix ceramics, mirrors, or Pyrex bakeware with bottle glass.',
      ],
      contaminationWarning:
        'Broken shards contaminate paper streams and pose laceration hazards to sorters.',
      localRuleReminder:
        'Offline Eco-Guide estimate: confirm whether your area collects glass curbside or at drop-off banks.',
    };
  }

  if (n.includes('can') || n.includes('aluminum') || n.includes('metal') || n.includes('tin')) {
    return {
      isAmbiguous: false,
      clarityMessage: '',
      objectName: 'Metal / Aluminum Container',
      materialType: 'Aluminum or Steel Tinplate',
      wasteCategory: 'Metal',
      classificationStatus: 'Recyclable',
      disposalMethod:
        'Empty, rinse briefly, and place in Metal / Dry Recycling.',
      preparationSteps: [
        'Drain remaining liquid or sauce and rinse quickly.',
        'Tuck sharp tin lids inside the can and pinch slightly closed.',
      ],
      environmentalImpact:
        'Recycling aluminum uses 95% less energy than refining virgin bauxite ore.',
      precautions: [
        'Keep pressurized aerosol cans empty before disposal and check local aerosol rules.',
      ],
      contaminationWarning:
        'Unclean food cans attract pests and contaminate neighboring paper.',
      localRuleReminder:
        'Offline Eco-Guide estimate: verify local curbside metal acceptance rules.',
    };
  }

  if (n.includes('banana') || n.includes('apple') || n.includes('orange') || n.includes('food') || n.includes('organic')) {
    return {
      isAmbiguous: false,
      clarityMessage: '',
      objectName: 'Organic Food Scrap',
      materialType: 'Biodegradable Wet Organic Matter',
      wasteCategory: 'Wet/Organic',
      classificationStatus: 'Recyclable',
      disposalMethod:
        'Place in the Wet / Organic Compost bin for municipal composting or home compost.',
      preparationSteps: [
        'Remove any plastic produce stickers, rubber bands, or twist ties.',
        'Drain excess moisture before adding to your compost caddy.',
      ],
      environmentalImpact:
        'Diverting organics from landfills cuts potent methane emissions and produces nutrient-rich compost.',
      precautions: [
        'Keep plastic liners out unless explicitly certified compostable by your city.',
      ],
      contaminationWarning:
        'Never mix organic food waste into dry paper or plastic recycling streams.',
      localRuleReminder:
        'Offline Eco-Guide estimate: verify whether meat/dairy scraps are accepted in municipal organics.',
    };
  }

  return {
    isAmbiguous: false,
    clarityMessage: '',
    objectName: 'Household Plastic / Packaging Container',
    materialType: 'Rigid Resin Plastic (#1 PET / #2 HDPE)',
    wasteCategory: 'Plastic',
    classificationStatus: 'Recyclable',
    disposalMethod:
      'Empty, rinse, dry, and place in Dry / Plastic Recycling if marked resin #1, #2, or #5.',
    preparationSteps: [
      'Check the stamped resin triangle (#1–#7) on the base.',
      'Empty contents, rinse lightly, and let drain dry.',
      'Re-attach plastic cap before placing in the dry recycling bin.',
    ],
    environmentalImpact:
      'Clean rigid #1/#2 plastics are remade into fibers and containers, cutting fossil feedstock use.',
    precautions: [
      'Avoid wishcycling flexible multi-layer snack wrappers or foam trays.',
    ],
    contaminationWarning:
      'Leftover oil or liquid can spoil surrounding cardboard and paper in single-stream bins.',
    localRuleReminder:
      'Offline Eco-Guide estimate (connect Gemini API Key for live image inspection & resin verification).',
  };
}

// ---------- EcoExchange Offline Draft Fallback ----------

export function buildDemoAutoFillDraft(fileName: string): EcoExchangeDraftResult {
  const lower = fileName.toLowerCase();
  if (lower.includes('book') || lower.includes('novel')) {
    return {
      isAmbiguousOrProhibited: false,
      validationMessage: '',
      title: 'Gently Read Hardcover Book Bundle',
      category: 'Books',
      condition: 'Like New',
      conditionNotes:
        'Bindings are tight and pages appear crisp with no visible spine creases or water marks (Offline Eco-Guide draft).',
      description:
        'A curated set of clean hardcover volumes ready for a new home reader or study shelf. Passing books onward avoids fresh paper pulp manufacturing and extends literacy value in the neighbourhood.',
      listingRecommendation: 'Free Donation',
      suggestedPrice: 0,
      pricingOrImpactReason:
        'AI Estimate (Offline Eco-Guide): Free community sharing typically finds a reader within 48 hours and saves ~1.4 kg of paper waste.',
      tags: ['Hardcover', 'Clean Pages', 'Zero-Waste', 'Community Share'],
    };
  }
  if (
    lower.includes('chair') ||
    lower.includes('desk') ||
    lower.includes('table') ||
    lower.includes('wood')
  ) {
    return {
      isAmbiguousOrProhibited: false,
      validationMessage: '',
      title: 'Compact Wooden Accent Side Table',
      category: 'Furniture',
      condition: 'Good',
      conditionNotes:
        'Sturdy frame with light surface scuffs consistent with normal indoor use (Offline Eco-Guide draft).',
      description:
        'Solid wood side table sized neatly for apartments, dorms, or reading corners. Reusing durable timber furniture keeps bulky wood composite out of municipal landfills.',
      listingRecommendation: 'Low-Cost Resale',
      suggestedPrice: 18,
      pricingOrImpactReason:
        'AI Estimate (Offline Eco-Guide): Similar secondhand wooden side tables typically list around $15–$22 locally.',
      tags: ['Solid Wood', 'Space-Saving', 'Apartment Ready', 'Zero-Waste'],
    };
  }
  return {
    isAmbiguousOrProhibited: false,
    validationMessage: '',
    title: 'Clean Reusable Household Item',
    category: 'Household Appliances',
    condition: 'Good',
    conditionNotes:
      'Exterior surfaces look clean and intact with minor everyday wear (Offline Eco-Guide draft).',
    description:
      'Well-maintained everyday household item ready for continued use in a local home. Extending product lifespan through EcoExchange reduces virgin manufacturing demand and packaging waste.',
    listingRecommendation: 'Free Donation',
    suggestedPrice: 0,
    pricingOrImpactReason:
      'AI Estimate (Offline Eco-Guide): Listing as a free local donation encourages fast pickup while keeping functional goods in circulation.',
    tags: ['Reusable', 'Clean Condition', 'Zero-Waste', 'Local Pickup'],
  };
}

// ---------- Unified Public Service Functions ----------

export async function askEcoBot(
  messages: Array<{ role: 'user' | 'model'; text: string }>
): Promise<{ reply: string; source: 'gemini' | 'offline' }> {
  const latestUserText =
    [...messages].reverse().find((m) => m.role === 'user')?.text ?? '';

  // 1. Try backend Express proxy if running
  const backend = await safeFetchJson('/api/ai/ecobot', { messages });
  if (backend.ok && typeof backend.data.reply === 'string' && backend.data.reply.trim()) {
    return { reply: backend.data.reply.trim(), source: 'gemini' };
  }

  // 2. Try direct @google/genai SDK if a client key is available
  const directAi = createDirectClient();
  if (directAi) {
    try {
      const sanitizedHistory = messages
        .slice(-14)
        .filter((m) => m.text.trim().length > 0)
        .map((m) => ({
          role: m.role,
          parts: [{ text: m.text.trim().slice(0, 2000) }],
        }));

      const reply = await generateWithFallback(directAi, {
        contents: sanitizedHistory,
        config: {
          systemInstruction: ECOBOT_SYSTEM_INSTRUCTION,
        },
      });
      if (reply) {
        return { reply, source: 'gemini' };
      }
    } catch {
      // Fall through gracefully to Offline Eco-Guide Responder
    }
  }

  // 3. Seamless Offline Eco-Guide Fallback (never shows broken red error box)
  return {
    reply: buildOfflineEcoBotReply(latestUserText),
    source: 'offline',
  };
}

export async function scanWasteImage(params: {
  imageBase64: string;
  mimeType: string;
  notes?: string;
}): Promise<{ result: ScanAnalysisResult; source: 'gemini' | 'offline' }> {
  // 1. Try backend Express proxy if running
  const backend = await safeFetchJson('/api/ai/scan', params);
  if (backend.ok && backend.data.result && typeof backend.data.result === 'object') {
    return {
      result: backend.data.result as ScanAnalysisResult,
      source: 'gemini',
    };
  }

  // 2. Try direct @google/genai SDK if a client key is available
  const directAi = createDirectClient();
  if (directAi) {
    try {
      const cleanBase64 = params.imageBase64
        .replace(/^data:image\/[a-zA-Z+]+;base64,/, '')
        .trim();
      const userNotes = params.notes?.trim()
        ? `Additional context from user: ${params.notes.trim().slice(0, 300)}`
        : 'Identify the waste item, material type, contamination state, and proper disposal steps.';

      const rawJson = await generateWithFallback(directAi, {
        contents: {
          parts: [
            {
              inlineData: {
                mimeType:
                  params.mimeType === 'image/jpg' ? 'image/jpeg' : params.mimeType,
                data: cleanBase64,
              },
            },
            { text: userNotes },
          ],
        },
        config: {
          systemInstruction: SCANNER_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isAmbiguous: { type: Type.BOOLEAN },
              clarityMessage: { type: Type.STRING },
              objectName: { type: Type.STRING },
              materialType: { type: Type.STRING },
              wasteCategory: { type: Type.STRING },
              classificationStatus: { type: Type.STRING },
              disposalMethod: { type: Type.STRING },
              preparationSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
              environmentalImpact: { type: Type.STRING },
              precautions: { type: Type.ARRAY, items: { type: Type.STRING } },
              contaminationWarning: { type: Type.STRING },
              localRuleReminder: { type: Type.STRING },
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
          },
        },
      });

      if (rawJson) {
        return {
          result: JSON.parse(rawJson) as ScanAnalysisResult,
          source: 'gemini',
        };
      }
    } catch {
      // Fall through gracefully to Offline Eco-Guide Scanner
    }
  }

  // 3. Seamless Offline Eco-Guide Fallback
  return {
    result: buildOfflineScanFallback(params.notes ?? '', params.mimeType),
    source: 'offline',
  };
}

export async function draftEcoExchangeListing(params: {
  imageBase64: string;
  mimeType: string;
  notes?: string;
  fileName?: string;
}): Promise<{ draft: EcoExchangeDraftResult; source: 'gemini' | 'offline' }> {
  // 1. Try backend Express proxy if running
  const backend = await safeFetchJson('/api/ai/ecoexchange-draft', {
    imageBase64: params.imageBase64,
    mimeType: params.mimeType,
    notes: params.notes,
  });
  if (backend.ok && backend.data.draft && typeof backend.data.draft === 'object') {
    return {
      draft: backend.data.draft as EcoExchangeDraftResult,
      source: 'gemini',
    };
  }

  // 2. Try direct @google/genai SDK if a client key is available
  const directAi = createDirectClient();
  if (directAi) {
    try {
      const cleanBase64 = params.imageBase64
        .replace(/^data:image\/[a-zA-Z+]+;base64,/, '')
        .trim();
      const userPrompt = params.notes?.trim()
        ? `Analyze this reusable item photo for EcoExchange. User note: ${params.notes.trim().slice(0, 250)}`
        : 'Analyze this item photo and generate an honest EcoExchange reuse marketplace listing draft.';

      const rawJson = await generateWithFallback(directAi, {
        contents: {
          parts: [
            {
              inlineData: {
                mimeType:
                  params.mimeType === 'image/jpg' ? 'image/jpeg' : params.mimeType,
                data: cleanBase64,
              },
            },
            { text: userPrompt },
          ],
        },
        config: {
          systemInstruction: ECOEXCHANGE_COMPOSER_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isAmbiguousOrProhibited: { type: Type.BOOLEAN },
              validationMessage: { type: Type.STRING },
              title: { type: Type.STRING },
              category: { type: Type.STRING },
              condition: { type: Type.STRING },
              conditionNotes: { type: Type.STRING },
              description: { type: Type.STRING },
              listingRecommendation: { type: Type.STRING },
              suggestedPrice: { type: Type.INTEGER },
              pricingOrImpactReason: { type: Type.STRING },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } },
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
          },
        },
      });

      if (rawJson) {
        return {
          draft: JSON.parse(rawJson) as EcoExchangeDraftResult,
          source: 'gemini',
        };
      }
    } catch {
      // Fall through gracefully to Offline Eco-Guide Auto-Fill
    }
  }

  // 3. Seamless Offline Eco-Guide Fallback
  return {
    draft: buildDemoAutoFillDraft(params.fileName || params.notes || 'item'),
    source: 'offline',
  };
}
