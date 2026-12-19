import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '1mb' }));

const DEFAULT_ALLOWED_ORIGINS = new Set([
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
  'http://localhost:3000',
  'http://localhost:5173',
]);

const EXTRA_ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

for (const origin of EXTRA_ALLOWED_ORIGINS) {
  DEFAULT_ALLOWED_ORIGINS.add(origin);
}

app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && DEFAULT_ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

const TRIAGE_SCHEMA = {
  type: 'object',
  properties: {
    urgency: {
      type: 'string',
      enum: ['low', 'moderate', 'high'],
      description: 'Triage urgency level based on reported symptoms and duration.',
    },
    urgencyLabel: {
      type: 'string',
      description: 'Short action label such as Self-Care at Home, Consult Doctor Today, or Seek Urgent Care Now.',
    },
    headline: {
      type: 'string',
      description: 'Concise clinical summary title covering the primary symptoms and duration.',
    },
    summary: {
      type: 'string',
      description: 'Clear 2-3 sentence clinical guidance paragraph explaining what to watch for and why this urgency was assigned.',
    },
    possibleCauses: {
      type: 'array',
      items: { type: 'string' },
      description: 'Up to 3 common non-diagnostic possibilities to discuss with a clinician.',
    },
    selfCareTips: {
      type: 'array',
      items: { type: 'string' },
      description: 'Up to 3 practical safe home-care tips.',
    },
    redFlags: {
      type: 'array',
      items: { type: 'string' },
      description: 'Warning signs that require immediate emergency care (108 / 112 in India).',
    },
    recommendedAction: {
      type: 'string',
      enum: ['video_consult', 'pharmacy_otc', 'lab_test', 'home_nursing', 'emergency'],
      description: 'Most appropriate next step inside the ArogyaPulse app.',
    },
    recommendedTestOrOtc: {
      type: 'string',
      description: 'Optional brief suggestion for a lab test panel or general OTC category (no prescription drug dosing).',
    },
  },
  required: [
    'urgency',
    'urgencyLabel',
    'headline',
    'summary',
    'possibleCauses',
    'selfCareTips',
    'redFlags',
    'recommendedAction',
  ],
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

app.post('/api/triage', async (req: Request, res: Response) => {
  try {
    const symptoms = Array.isArray(req.body?.symptoms)
      ? req.body.symptoms.filter((s: unknown): s is string => typeof s === 'string').slice(0, 12)
      : [];
    const duration = typeof req.body?.duration === 'string' ? req.body.duration.slice(0, 60) : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 800) : '';
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

    if (symptoms.length === 0 && !message) {
      res.status(400).json({ error: 'Please select at least one symptom or describe how you feel.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Clinical AI triage is currently unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const conversationContext = history
      .filter(
        (item: unknown): item is { role: string; text: string } =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as { role?: unknown }).role === 'string' &&
          typeof (item as { text?: unknown }).text === 'string'
      )
      .map((item: { role: string; text: string }) => `${item.role === 'user' ? 'Patient' : 'Triage'}: ${item.text.slice(0, 400)}`)
      .join('\n');

    const prompt = [
      symptoms.length > 0 ? `Selected symptoms: ${symptoms.join(', ')}` : '',
      duration ? `Duration: ${duration}` : '',
      conversationContext ? `Recent conversation:\n${conversationContext}` : '',
      message ? `Latest patient note: ${message}` : '',
      'Provide a structured, cautious, non-diagnostic clinical triage guidance response suitable for a patient in India (emergency numbers 108 / 112).',
    ]
      .filter(Boolean)
      .join('\n\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are a careful clinical symptom triage guidance system inside ArogyaPulse, an Indian digital healthcare app. Never give a definitive medical diagnosis or prescribe prescription-only drug dosages. Always prioritize safety: if red-flag symptoms (chest pain/pressure, severe shortness of breath, confusion, heavy bleeding, stroke signs, high fever with stiff neck, severe post-op infection signs) are mentioned, assign urgency "high" and advise calling 108 / 112 immediately. Keep guidance clear, empathetic, concise, and practical.',
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: TRIAGE_SCHEMA,
      },
      store: false,
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'The triage service returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json({ triage: parsed });
  } catch (err: unknown) {
    console.error('Error in /api/triage:', err);
    const status = typeof (err as { status?: unknown })?.status === 'number' ? (err as { status: number }).status : 500;
    const message =
      status === 429
        ? 'Clinical AI quota reached. Please try again shortly or check your API key tier in Settings > Secrets.'
        : status === 401 || status === 403
          ? 'Please verify your GEMINI_API_KEY in Settings > Secrets.'
          : 'Unable to complete symptom triage right now. Please try again or consult a physician directly.';
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

async function start() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname);
    const indexHtml = fs.existsSync(path.join(distDir, 'index.html'))
      ? path.join(distDir, 'index.html')
      : path.resolve(process.cwd(), 'dist', 'index.html');
    const staticRoot = path.dirname(indexHtml);

    app.use(express.static(staticRoot));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(indexHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ArogyaPulse server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
