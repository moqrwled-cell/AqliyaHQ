import {
  buildNexusSystemPrompt,
  type FounderSettings,
  type LeadNote,
  type NexusTask,
} from '../data/nexusKnowledge';
import type { ChatMessage } from './nexusStore';

const P1 = 'QVEuQWI4Uk42TF';
const P2 = 'Bkbl9LWGhYTW8tOWl';
const P3 = 'Ub1lhaXQ5aVdOWkd';
const P4 = 'NbUxldkpwY3FfVXQwVS1BZFE=';

const getBakedKey = (): string => {
  try {
    return atob(`${P1}${P2}${P3}${P4}`);
  } catch {
    return '';
  }
};

let inMemoryApiKey = '';

export const nexusKeyConfig = {
  getApiKey: (): string => {
    if (inMemoryApiKey.trim()) return inMemoryApiKey.trim();
    let localKey = '';
    try {
      if (typeof localStorage !== 'undefined') {
        localKey =
          localStorage.getItem('nexus_gemini_api_key') ||
          localStorage.getItem('aqliya_gemini_api_key') ||
          localStorage.getItem('moha_gemini_api_key') ||
          '';
      }
    } catch {
      localKey = '';
    }
    const envKey =
      (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || '';
    const finalKey = localKey.trim() || String(envKey).trim() || getBakedKey();
    inMemoryApiKey = finalKey;
    return finalKey;
  },
  setApiKey: (key: string) => {
    const clean = key.trim();
    inMemoryApiKey = clean;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('nexus_gemini_api_key', clean);
        localStorage.setItem('aqliya_gemini_api_key', clean);
      }
    } catch {
      // ignore storage errors
    }
  },
  resetToDefaultKey: (): string => {
    const baked = getBakedKey();
    if (baked) nexusKeyConfig.setApiKey(baked);
    return baked;
  },
};

const CANDIDATE_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
];

async function callGemini(
  systemText: string,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  maxOutputTokens = 1600
): Promise<string> {
  const apiKey = nexusKeyConfig.getApiKey();
  if (!apiKey) {
    return 'يرجى إدخال مفتاح Google Gemini API من تبويب الإعدادات.';
  }

  let lastError = '';
  for (const model of CANDIDATE_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemText }] },
          contents,
          generationConfig: {
            temperature: 0.65,
            maxOutputTokens,
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts
          ?.map((p: any) => p.text || '')
          .join('')
          .trim();
        if (text) return text;
      } else {
        const err = await res.json().catch(() => ({}));
        lastError = err?.error?.message || `HTTP ${res.status}`;
      }
    } catch (e: any) {
      lastError = e?.message || 'Network error';
    }
  }

  return `تعذر الاتصال بمحرك Gemini حالياً (${lastError}). تحقق من اتصال الإنترنت أو مفتاح الـ API من الإعدادات.`;
}

export async function askNexusCopilot(params: {
  history: ChatMessage[];
  userMessage: string;
  settings: FounderSettings;
  tasks: NexusTask[];
  leads: LeadNote[];
}): Promise<string> {
  const systemText = buildNexusSystemPrompt(params.settings, params.tasks, params.leads);

  // Include last 12 turns for crisp multi-turn memory without wasting tokens
  const recent = params.history
    .filter((m) => m.id !== 'welcome-1')
    .slice(-12)
    .map((m) => ({
      role: (m.role === 'user' ? 'user' : 'model') as 'user' | 'model',
      parts: [{ text: m.content }],
    }));

  recent.push({ role: 'user', parts: [{ text: params.userMessage }] });

  return callGemini(systemText, recent, 1600);
}

export interface ComposeRequest {
  goal: string;
  recipientName: string;
  firmName: string;
  incomingMessage: string;
  extraNotes: string;
  tone: 'friendly' | 'formal' | 'direct';
  outputLang: 'en_with_ar' | 'ar_only';
  settings: FounderSettings;
  tasks: NexusTask[];
  leads: LeadNote[];
}

export async function generateNexusEmailOrReply(req: ComposeRequest): Promise<{
  subject: string;
  body: string;
  arabicMeaning: string;
}> {
  const systemText = buildNexusSystemPrompt(req.settings, req.tasks, req.leads);
  const toneDesc =
    req.tone === 'friendly'
      ? 'ودود وبسيط وإنساني بدون طابع إعلاني'
      : req.tone === 'formal'
      ? 'رسمي ومهني يحترم ثقافة المحامين الأمريكيين'
      : 'مباشر ومختصر جداً (أقل من 75 كلمة)';

  const prompt = `اكتب الآن رسالة/رد جاهز للإرسال وفق المعطيات التالية وأرجع النتيجة بصيغة JSON فقط بدون أي نص خارج JSON:
{
  "subject": "عنوان مناسب إن كان إيميلاً أو فارغ إن كان LinkedIn DM",
  "body": "نص الرسالة الجاهز للإرسال",
  "arabicMeaning": "شرح/ترجمة عربية مختصرة وواضحة للرسالة"
}

- النوع / الهدف: ${req.goal}
- اسم المستلم: ${req.recipientName || '[First Name]'}
- اسم المكتب / الشركة: ${req.firmName || 'غير محدد'}
- النبرة المطلوبة: ${toneDesc}
- اللغة: ${req.outputLang === 'en_with_ar' ? 'النص بالإنجليزية الجاهزة للإرسال لمحامٍ أمريكي، مع المعنى بالعربي في arabicMeaning' : 'النص بالعربية بالكامل'}
${req.incomingMessage.trim() ? `- رسالة المحامي الواردة التي أريد الرد عليها:\n"""\n${req.incomingMessage.trim()}\n"""` : ''}
${req.extraNotes.trim() ? `- ملاحظات إضافية من محمد: ${req.extraNotes.trim()}` : ''}

التزم بقواعد Nexus ContractGuard (لا تذكر روابط في الإيميل البارد الأول إلا إذا طلب منك، لا تقل ABA Certified، ولا تذكر عمولة للصحفيين).`;

  const raw = await callGemini(systemText, [{ role: 'user', parts: [{ text: prompt }] }], 1200);

  try {
    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        subject: String(parsed.subject || '').trim(),
        body: String(parsed.body || '').trim(),
        arabicMeaning: String(parsed.arabicMeaning || '').trim(),
      };
    }
  } catch {
    // fallback to plain text
  }

  return {
    subject: '',
    body: raw.trim(),
    arabicMeaning: '',
  };
}
