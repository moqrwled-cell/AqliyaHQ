import {
  DEFAULT_FOUNDER_SETTINGS,
  INITIAL_NEXUS_TASKS,
  type FounderSettings,
  type LeadNote,
  type NexusTask,
} from '../data/nexusKnowledge';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

const KEYS = {
  CHAT: 'nexus_copilot_chat_v1',
  SETTINGS: 'nexus_copilot_settings_v1',
  TASKS: 'nexus_copilot_tasks_v1',
  LEADS: 'nexus_copilot_leads_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Storage write failed:', e);
  }
}

export const INITIAL_WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome-1',
  role: 'assistant',
  createdAt: new Date().toISOString(),
  content: `أهلاً محمد 👋

هذا تطبيقك الجديد المخصص بالكامل لـ **Nexus ContractGuard** فقط — بدون أي تشتيت.

أعرف حالة المشروع بالكامل (آخر تحديث \`b4649d9\`، اختبار 150 عقداً \`1205/1205\`، الباقات \`$199/$299\`، قوالب War Room، ومشكلة حد Namecheap).

**أقدر أساعدك فوراً في:**
- صياغة إيميلات باردة أو متابعات جاهزة مع معناها بالعربي
- الرد على أي رسالة أو اعتراض من محامٍ (فقط الصق رسالته هنا)
- كتابة رسائل LinkedIn ودودة وقصيرة
- متابعة الخطوات المتبقية للوصول لأول مبيعات وتقييمات حقيقية`,
};

export const NexusStore = {
  getChat: (): ChatMessage[] => {
    const saved = safeRead<ChatMessage[]>(KEYS.CHAT, []);
    return saved.length > 0 ? saved : [INITIAL_WELCOME_MESSAGE];
  },
  saveChat: (messages: ChatMessage[]) => safeWrite(KEYS.CHAT, messages.slice(-80)),
  clearChat: (): ChatMessage[] => {
    const fresh = [{ ...INITIAL_WELCOME_MESSAGE, id: `welcome-${Date.now()}`, createdAt: new Date().toISOString() }];
    safeWrite(KEYS.CHAT, fresh);
    return fresh;
  },

  getSettings: (): FounderSettings => ({
    ...DEFAULT_FOUNDER_SETTINGS,
    ...safeRead<Partial<FounderSettings>>(KEYS.SETTINGS, {}),
  }),
  saveSettings: (settings: FounderSettings) => safeWrite(KEYS.SETTINGS, settings),

  getTasks: (): NexusTask[] => {
    const saved = safeRead<NexusTask[] | null>(KEYS.TASKS, null);
    if (saved && Array.isArray(saved) && saved.length > 0) return saved;
    safeWrite(KEYS.TASKS, INITIAL_NEXUS_TASKS);
    return INITIAL_NEXUS_TASKS;
  },
  saveTasks: (tasks: NexusTask[]) => safeWrite(KEYS.TASKS, tasks),

  getLeads: (): LeadNote[] => safeRead<LeadNote[]>(KEYS.LEADS, []),
  saveLeads: (leads: LeadNote[]) => safeWrite(KEYS.LEADS, leads),

  exportBackupJSON: () => {
    const payload = {
      app: 'Nexus Copilot',
      exportedAt: new Date().toISOString(),
      chat: NexusStore.getChat(),
      settings: NexusStore.getSettings(),
      tasks: NexusStore.getTasks(),
      leads: NexusStore.getLeads(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-copilot-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  importBackupJSON: async (file: File): Promise<{ ok: boolean; message: string }> => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (Array.isArray(data.chat)) safeWrite(KEYS.CHAT, data.chat);
      if (data.settings && typeof data.settings === 'object') safeWrite(KEYS.SETTINGS, data.settings);
      if (Array.isArray(data.tasks)) safeWrite(KEYS.TASKS, data.tasks);
      if (Array.isArray(data.leads)) safeWrite(KEYS.LEADS, data.leads);
      return { ok: true, message: 'تمت استعادة النسخة الاحتياطية بنجاح.' };
    } catch {
      return { ok: false, message: 'تعذر قراءة الملف — تأكد أنه ملف JSON صحيح.' };
    }
  },
};
