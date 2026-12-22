import React, { useState, useRef } from 'react';
import {
  Key,
  Save,
  Check,
  Download,
  Upload,
  RotateCcw,
  ExternalLink,
  ShieldCheck,
  User,
  Fingerprint,
  Lock,
} from 'lucide-react';
import type { FounderSettings } from '../../data/nexusKnowledge';
import { nexusKeyConfig } from '../../lib/nexusAI';
import { NexusStore } from '../../lib/nexusStore';

interface NexusSettingsViewProps {
  settings: FounderSettings;
  onSaveSettings: (s: FounderSettings) => void;
  onDataRestored: () => void;
}

export const NexusSettingsView: React.FC<NexusSettingsViewProps> = ({
  settings,
  onSaveSettings,
  onDataRestored,
}) => {
  const [apiKey, setApiKey] = useState(nexusKeyConfig.getApiKey());
  const [form, setForm] = useState<FounderSettings>(settings);
  const [savedFlag, setSavedFlag] = useState(false);
  const [importMsg, setImportMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const bioBridge = (window as any).NexusBiometric as
    | { isAvailable: () => boolean; isEnabled: () => boolean; setEnabled: (v: boolean) => void; lockNow: () => void }
    | undefined;
  const [bioEnabled, setBioEnabled] = useState<boolean>(() => {
    try {
      return bioBridge ? bioBridge.isEnabled() : true;
    } catch {
      return true;
    }
  });
  const bioAvailable = (() => {
    try {
      return bioBridge ? bioBridge.isAvailable() : false;
    } catch {
      return false;
    }
  })();

  const handleToggleBio = () => {
    const next = !bioEnabled;
    setBioEnabled(next);
    try {
      bioBridge?.setEnabled(next);
    } catch {
      // ignore
    }
  };

  const handleLockNow = () => {
    try {
      bioBridge?.lockNow();
    } catch {
      // ignore
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    nexusKeyConfig.setApiKey(apiKey);
    onSaveSettings(form);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 1800);
  };

  const handleRestoreDefaultKey = () => {
    const restored = nexusKeyConfig.resetToDefaultKey();
    setApiKey(restored);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await NexusStore.importBackupJSON(file);
    setImportMsg(res.message);
    if (res.ok) onDataRestored();
    if (fileRef.current) fileRef.current.value = '';
    setTimeout(() => setImportMsg(''), 3500);
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-3 border-b border-white/[0.07] bg-[#0b0f17] flex-shrink-0 text-right">
        <h1 className="text-sm font-bold text-white">الإعدادات</h1>
        <p className="text-[11px] text-zinc-400">مفتاح Gemini • توقيع الإيميلات • النسخ الاحتياطي</p>
      </div>

      <form onSubmit={handleSave} className="flex-1 min-h-0 overflow-y-auto px-3.5 py-4 space-y-4">
        {/* Biometric / Fingerprint Lock */}
        <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleToggleBio}
              className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                bioEnabled
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-white/[0.06] border-white/10 text-zinc-400'
              }`}
            >
              {bioEnabled ? 'مفعّلة' : 'متوقفة'}
            </button>
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Fingerprint className="h-4 w-4 text-cyan-400" />
              <span>حماية بصمة الجهاز</span>
            </span>
          </div>

          <p className="text-[11px] text-zinc-400 leading-relaxed">
            {bioBridge
              ? bioAvailable
                ? 'يقفل التطبيق تلقائياً عند التشغيل أو بعد 15 ثانية في الخلفية باستخدام بصمة الجهاز أو رمز القفل، مع إخفاء محتواه من شاشة التطبيقات الحديثة.'
                : 'الجهاز الحالي لا يحتوي على بصمة أو رمز قفل مفعّل في إعدادات أندرويد.'
              : 'ميزة القفل بالبصمة تعمل تلقائياً على تطبيق أندرويد المثبّت (APK).'}
          </p>

          {bioBridge && bioAvailable && (
            <button
              type="button"
              onClick={handleLockNow}
              className="w-full py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs text-white font-semibold flex items-center justify-center gap-1.5"
            >
              <Lock className="h-3.5 w-3.5 text-cyan-400" />
              <span>قفل التطبيق الآن</span>
            </button>
          )}
        </div>

        {/* Gemini API Key */}
        <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleRestoreDefaultKey}
              className="text-[11px] text-zinc-400 hover:text-white inline-flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              <span>استعادة المفتاح المدمج</span>
            </button>
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Key className="h-4 w-4 text-emerald-400" />
              <span>مفتاح Google Gemini API</span>
            </span>
          </div>

          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIzaSy..."
            className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white font-mono outline-none focus:border-emerald-500/50"
          />

          <p className="text-[11px] text-emerald-400/90 flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0" />
            <span>المفتاح محفوظ ومدمج محلياً ليعمل المساعد فوراً بدون انقطاع.</span>
          </p>
        </div>

        {/* Founder Signature & Email Defaults */}
        <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3.5 space-y-2.5">
          <h2 className="text-xs font-bold text-white flex items-center gap-1.5">
            <User className="h-4 w-4 text-cyan-400" />
            <span>بيانات المرسل (تُستخدم تلقائياً في الإيميلات)</span>
          </h2>

          {[
            { key: 'senderName', label: 'الاسم' },
            { key: 'companyName', label: 'اسم الشركة / الأداة' },
            { key: 'senderEmail', label: 'بريد الإرسال الرسمي' },
            { key: 'demoUrl', label: 'رابط الديمو المجاني' },
            { key: 'mailingAddress', label: 'العنوان البريدي (CAN-SPAM)' },
            { key: 'optOutLine', label: 'سطر إلغاء الاشتراك' },
          ].map((f) => (
            <div key={f.key}>
              <label className="text-[11px] text-zinc-400 block mb-1">{f.label}</label>
              <input
                type="text"
                dir="ltr"
                value={(form as any)[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white outline-none focus:border-emerald-500/50"
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center justify-center gap-2 transition-colors"
        >
          {savedFlag ? (
            <>
              <Check className="h-4 w-4" />
              <span>تم الحفظ بنجاح</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>حفظ الإعدادات</span>
            </>
          )}
        </button>

        {/* Backup & Restore */}
        <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3.5 space-y-2.5">
          <h2 className="text-xs font-bold text-white">نسخ احتياطي للبيانات (JSON)</h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => NexusStore.exportBackupJSON()}
              className="py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs text-white font-semibold flex items-center justify-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5 text-amber-400" />
              <span>تصدير</span>
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs text-white font-semibold flex items-center justify-center gap-1.5"
            >
              <Upload className="h-3.5 w-3.5 text-cyan-400" />
              <span>استيراد</span>
            </button>
            <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
          </div>
          {importMsg && <p className="text-[11px] text-emerald-400 text-center">{importMsg}</p>}
        </div>

        {/* APK Releases Link */}
        <a
          href="https://github.com/moqrwled-cell/AqliyaHQ/releases"
          target="_blank"
          rel="noreferrer"
          className="w-full py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs text-zinc-200 font-semibold flex items-center justify-center gap-1.5"
        >
          <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
          <span>تحقق من آخر تحديث APK على GitHub</span>
        </a>
      </form>
    </div>
  );
};
