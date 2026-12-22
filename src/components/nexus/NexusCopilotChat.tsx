import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Copy,
  Check,
  Trash2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type { ChatMessage } from '../../lib/nexusStore';

interface NexusCopilotChatProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSend: (text: string) => void;
  onClear: () => void;
}

const QUICK_PROMPTS = [
  { label: 'أين وصل المشروع؟', text: 'أعطني ملخص سريع ودقيق: أين وصل شغل Nexus ContractGuard الآن وما الأهم أعمله اليوم؟' },
  { label: 'إيميل بارد لمحامٍ', text: 'اكتب لي إيميل بارد قصير (أقل من 85 كلمة، بدون روابط ولا سعر) لمحامٍ أمريكي مستقل مع Subject ومعناه بالعربي.' },
  { label: 'رسالة LinkedIn ودودة', text: 'اكتب لي رسالة LinkedIn قصيرة وودودة لمحامٍ أمريكي أطلب فيها رأيه الصادق وتجربة الديمو بدون أسلوب بيعي، مع ترجمتها بالعربي.' },
  { label: 'متابعة اليوم 3', text: 'اكتب لي رسالة متابعة لطيفة لليوم الثالث (Follow-up) لمحامٍ لم يرد على إيميلي الأول، مع ترجمتها بالعربي.' },
  { label: 'رد على اعتراض خصوصية', text: 'محامٍ سألني: "كيف أضمن أن ملفات الموكلين لا تُرفع للسحابة وتوافق ABA Rule 1.6؟" — اكتب لي أفضل رد مهني مع معناه بالعربي.' },
  { label: 'حد Namecheap 554', text: 'تذكّرني بالحل السريع والجدول الآمن لمشكلة Namecheap SMTP 554 5.7.1.' },
];

export const NexusCopilotChat: React.FC<NexusCopilotChatProps> = ({
  messages,
  isLoading,
  onSend,
  onClear,
}) => {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = input.trim();
    if (!clean || isLoading) return;
    setInput('');
    onSend(clean);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // fallback
    }
  };

  const toggleVoice = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('الإدخال الصوتي غير مدعوم في هذا المتصفح.');
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'ar-PS';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Slim Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] bg-[#0b0f17] flex-shrink-0">
        <button
          onClick={onClear}
          className="p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-white/[0.05] transition-colors"
          title="محادثة جديدة"
        >
          <Trash2 className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5 text-right">
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">مساعد Nexus Copilot</h1>
            <p className="text-[11px] text-emerald-400 flex items-center justify-end gap-1">
              <span>متصل بسياق Nexus ContractGuard</span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" />
            </p>
          </div>
          <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-300">
            <Sparkles className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-4 space-y-3">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-start' : 'justify-end'}`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed selectable-text whitespace-pre-wrap break-words ${
                  isUser
                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-white rounded-br-sm'
                    : 'bg-[#111620] border border-white/[0.08] text-zinc-100 rounded-bl-sm'
                }`}
              >
                {msg.content}

                {!isUser && (
                  <div className="mt-2 pt-1.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-500">
                    <button
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg hover:bg-white/[0.06] text-zinc-300 transition-colors"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          <span className="text-emerald-400">تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                    <span>Nexus Copilot</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex justify-end">
            <div className="rounded-2xl px-4 py-3 bg-[#111620] border border-white/[0.08] text-zinc-300 text-xs flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" />
              <span>جارٍ الصياغة...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts Strip */}
      <div className="px-3 py-2 border-t border-white/[0.05] bg-[#080c12] flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-shrink-0">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q.label}
            onClick={() => onSend(q.text)}
            disabled={isLoading}
            className="flex-shrink-0 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-emerald-500/15 border border-white/[0.08] hover:border-emerald-500/30 text-[11px] font-medium text-zinc-200 transition-colors disabled:opacity-50"
          >
            {q.label}
          </button>
        ))}
      </div>

      {/* Composer Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="px-3 py-2.5 bg-[#0b0f17] border-t border-white/[0.07] flex items-end gap-2 flex-shrink-0"
      >
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="h-10 w-10 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/10 disabled:text-zinc-500 text-black flex items-center justify-center flex-shrink-0 transition-colors active:scale-95"
          title="إرسال"
        >
          <Send className="h-4 w-4" />
        </button>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          rows={1}
          placeholder="اسأل عن المشروع أو الصق رسالة محامٍ لأكتب لك الرد..."
          className="flex-1 min-h-[40px] max-h-28 resize-none rounded-xl bg-[#131926] border border-white/10 focus:border-emerald-500/50 px-3.5 py-2.5 text-[13px] text-white placeholder-zinc-500 outline-none selectable-text"
        />

        <button
          type="button"
          onClick={toggleVoice}
          className={`h-10 w-10 rounded-xl border flex items-center justify-center flex-shrink-0 transition-colors ${
            isListening
              ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 animate-pulse'
              : 'bg-white/[0.05] border-white/10 text-zinc-300 hover:text-white'
          }`}
          title="إملاء صوتي بالعربي"
        >
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>
      </form>
    </div>
  );
};
