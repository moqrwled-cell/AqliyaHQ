import React, { useState } from 'react';
import {
  Wand2,
  Copy,
  Check,
  Mail,
  Loader2,
  BookOpen,
  Sparkles,
  MessageSquarePlus,
} from 'lucide-react';
import {
  READY_TEMPLATES,
  type FounderSettings,
  type LeadNote,
  type NexusTask,
  type ReadyTemplate,
} from '../../data/nexusKnowledge';
import { generateNexusEmailOrReply } from '../../lib/nexusAI';

interface NexusComposerViewProps {
  settings: FounderSettings;
  tasks: NexusTask[];
  leads: LeadNote[];
  onSendToChat: (prompt: string) => void;
}

const GOALS = [
  'إيميل بارد لمحامٍ مستقل (Solo)',
  'إيميل بارد لشريك مكتب تجاري (Tier 1)',
  'الرد على رسالة أو اعتراض محامٍ',
  'رسالة LinkedIn قصيرة وودودة',
  'متابعة لطيفة (Follow-up)',
  'رسالة لصانع محتوى قانوني (Wave 1)',
  'رسالة لصحفي قانوني (Wave 2 — بدون عمولة)',
  'طلب تقييم صادق بعد تجربة الديمو',
];

const TEMPLATE_CATEGORIES: Array<{ key: 'all' | ReadyTemplate['category']; label: string }> = [
  { key: 'all', label: 'الكل' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'cold_email', label: 'إيميل بارد' },
  { key: 'followup', label: 'متابعة' },
  { key: 'objection', label: 'اعتراضات' },
  { key: 'partners', label: 'شركاء' },
];

export const NexusComposerView: React.FC<NexusComposerViewProps> = ({
  settings,
  tasks,
  leads,
  onSendToChat,
}) => {
  const [subTab, setSubTab] = useState<'generate' | 'templates'>('generate');

  // Generator state
  const [goal, setGoal] = useState(GOALS[2]);
  const [recipientName, setRecipientName] = useState('');
  const [firmName, setFirmName] = useState('');
  const [incomingMessage, setIncomingMessage] = useState('');
  const [extraNotes, setExtraNotes] = useState('');
  const [tone, setTone] = useState<'friendly' | 'formal' | 'direct'>('friendly');
  const [outputLang, setOutputLang] = useState<'en_with_ar' | 'ar_only'>('en_with_ar');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<{ subject: string; body: string; arabicMeaning: string } | null>(null);

  // Template filter state
  const [tplCategory, setTplCategory] = useState<'all' | ReadyTemplate['category']>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      const out = await generateNexusEmailOrReply({
        goal,
        recipientName,
        firmName,
        incomingMessage,
        extraNotes,
        tone,
        outputLang,
        settings,
        tasks,
        leads,
      });
      setResult(out);
    } finally {
      setIsGenerating(false);
    }
  };

  const openMailto = (subject: string, body: string) => {
    const href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(href, '_blank');
  };

  const filteredTemplates =
    tplCategory === 'all'
      ? READY_TEMPLATES
      : READY_TEMPLATES.filter((t) => t.category === tplCategory);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header + Sub-tabs */}
      <div className="px-4 py-3 border-b border-white/[0.07] bg-[#0b0f17] flex-shrink-0 space-y-2.5">
        <div className="text-right">
          <h1 className="text-sm font-bold text-white">استوديو الإيميلات والردود</h1>
          <p className="text-[11px] text-zinc-400">صياغة مخصصة لـ Nexus ContractGuard بالذكاء الاصطناعي + قوالب جاهزة</p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-white/[0.06]">
          <button
            onClick={() => setSubTab('generate')}
            className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              subTab === 'generate'
                ? 'bg-emerald-500 text-black'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>مولّد ذكي</span>
          </button>
          <button
            onClick={() => setSubTab('templates')}
            className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              subTab === 'templates'
                ? 'bg-emerald-500 text-black'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>قوالب جاهزة ({READY_TEMPLATES.length})</span>
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-4 space-y-4">
        {subTab === 'generate' ? (
          <>
            <form onSubmit={handleGenerate} className="space-y-3">
              {/* Goal */}
              <div>
                <label className="text-xs text-zinc-300 font-semibold block mb-1">الهدف / نوع الرسالة</label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-xl bg-[#111620] border border-white/10 px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500/50"
                >
                  {GOALS.map((g) => (
                    <option key={g} value={g} className="bg-[#111620]">
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              {/* Recipient & Firm */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">اسم المستلم (اختياري)</label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="John / Sarah"
                    className="w-full rounded-xl bg-[#111620] border border-white/10 px-3 py-2 text-xs text-white placeholder-zinc-600 outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">اسم المكتب (اختياري)</label>
                  <input
                    type="text"
                    value={firmName}
                    onChange={(e) => setFirmName(e.target.value)}
                    placeholder="Smith Law LLC"
                    className="w-full rounded-xl bg-[#111620] border border-white/10 px-3 py-2 text-xs text-white placeholder-zinc-600 outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              {/* Incoming message */}
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">
                  رسالة المحامي الواردة للرد عليها (اختياري — الصقها هنا)
                </label>
                <textarea
                  value={incomingMessage}
                  onChange={(e) => setIncomingMessage(e.target.value)}
                  rows={3}
                  placeholder="مثال: Thanks, how do you handle ABA Rule 1.6 confidentiality?"
                  className="w-full rounded-xl bg-[#111620] border border-white/10 px-3 py-2 text-xs text-white placeholder-zinc-600 outline-none focus:border-emerald-500/50 selectable-text"
                />
              </div>

              {/* Extra notes */}
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">ملاحظة إضافية (اختياري)</label>
                <input
                  type="text"
                  value={extraNotes}
                  onChange={(e) => setExtraNotes(e.target.value)}
                  placeholder="مثال: اذكر فيديو فصل الواي فاي 45 ثانية أو اكتبها قصيرة جداً"
                  className="w-full rounded-xl bg-[#111620] border border-white/10 px-3 py-2 text-xs text-white placeholder-zinc-600 outline-none focus:border-emerald-500/50"
                />
              </div>

              {/* Tone & Lang */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">النبرة</label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value as any)}
                    className="w-full rounded-xl bg-[#111620] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value="friendly" className="bg-[#111620]">ودودة وبسيطة</option>
                    <option value="formal" className="bg-[#111620]">رسمية قانونية</option>
                    <option value="direct" className="bg-[#111620]">مباشرة ومختصرة</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">اللغة</label>
                  <select
                    value={outputLang}
                    onChange={(e) => setOutputLang(e.target.value as any)}
                    className="w-full rounded-xl bg-[#111620] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value="en_with_ar" className="bg-[#111620]">إنجليزي + ترجمة عربية</option>
                    <option value="ar_only" className="bg-[#111620]">عربي فقط</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center justify-center gap-2 active:scale-[0.99] transition-all disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جارٍ توليد الرسالة...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>اكتب الرسالة الآن</span>
                  </>
                )}
              </button>
            </form>

            {/* Generated Result */}
            {result && (
              <div className="rounded-2xl bg-[#111620] border border-emerald-500/30 p-3.5 space-y-3">
                {result.subject && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => copyText('res-sub', result.subject)}
                        className="text-[11px] text-emerald-400 flex items-center gap-1"
                      >
                        {copiedKey === 'res-sub' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedKey === 'res-sub' ? 'تم النسخ' : 'نسخ العنوان'}</span>
                      </button>
                      <span className="text-[11px] text-zinc-400 font-semibold">Subject:</span>
                    </div>
                    <div dir="ltr" className="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] text-xs text-white font-mono selectable-text">
                      {result.subject}
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => copyText('res-body', result.body)}
                      className="text-[11px] text-emerald-400 flex items-center gap-1"
                    >
                      {copiedKey === 'res-body' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedKey === 'res-body' ? 'تم النسخ' : 'نسخ النص'}</span>
                    </button>
                    <span className="text-[11px] text-zinc-400 font-semibold">الرسالة الجاهزة:</span>
                  </div>
                  <div
                    dir={outputLang === 'en_with_ar' ? 'ltr' : 'rtl'}
                    className="p-3 rounded-xl bg-black/40 border border-white/[0.06] text-xs text-zinc-100 leading-relaxed whitespace-pre-wrap selectable-text"
                  >
                    {result.body}
                  </div>
                </div>

                {result.arabicMeaning && (
                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-zinc-300 leading-relaxed selectable-text">
                    <span className="text-[11px] font-bold text-amber-300 block mb-1">المعنى بالعربي:</span>
                    {result.arabicMeaning}
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => openMailto(result.subject, result.body)}
                    className="flex-1 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs text-white font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Mail className="h-3.5 w-3.5 text-cyan-400" />
                    <span>فتح في تطبيق البريد</span>
                  </button>
                  <button
                    onClick={() =>
                      onSendToChat(`طوّر أو عدّل هذه الرسالة لي:\n${result.subject ? `Subject: ${result.subject}\n` : ''}${result.body}`)
                    }
                    className="py-2 px-3 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs text-zinc-200 flex items-center justify-center gap-1.5"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5 text-emerald-400" />
                    <span>تعديل في الشات</span>
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Templates Library */
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {TEMPLATE_CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  onClick={() => setTplCategory(c.key)}
                  className={`flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                    tplCategory === c.key
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-white/[0.03] border-white/[0.08] text-zinc-400 hover:text-white'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {filteredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-300 border border-white/[0.08] flex-shrink-0">
                    {tpl.categoryLabel}
                  </span>
                  <h3 className="text-xs font-bold text-white leading-snug text-right">{tpl.title}</h3>
                </div>

                {tpl.subject && (
                  <div dir="ltr" className="px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/[0.05] text-[11px] text-amber-200 font-mono flex items-center justify-between gap-2">
                    <span className="truncate selectable-text">Subject: {tpl.subject}</span>
                    <button
                      onClick={() => copyText(`${tpl.id}-sub`, tpl.subject || '')}
                      className="text-zinc-400 hover:text-emerald-400 flex-shrink-0"
                    >
                      {copiedKey === `${tpl.id}-sub` ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </div>
                )}

                <div dir="ltr" className="p-2.5 rounded-xl bg-black/40 border border-white/[0.05] text-[12px] text-zinc-100 leading-relaxed whitespace-pre-wrap selectable-text">
                  {tpl.body}
                </div>

                <p className="text-[11px] text-zinc-400 leading-relaxed bg-white/[0.02] p-2 rounded-lg border border-white/[0.04]">
                  <span className="text-zinc-300 font-semibold">المعنى: </span>
                  {tpl.arabicMeaning}
                </p>

                {tpl.tip && (
                  <p className="text-[11px] text-amber-300/90 leading-snug">
                    💡 {tpl.tip}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    onClick={() => copyText(`${tpl.id}-body`, tpl.body)}
                    className="flex-1 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    {copiedKey === `${tpl.id}-body` ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedKey === `${tpl.id}-body` ? 'تم النسخ!' : 'نسخ الرسالة'}</span>
                  </button>
                  <button
                    onClick={() =>
                      onSendToChat(`خصّص هذا القالب لي:\n${tpl.subject ? `Subject: ${tpl.subject}\n` : ''}${tpl.body}`)
                    }
                    className="py-2 px-3 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs text-zinc-200"
                  >
                    تخصيص بالمساعد
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
