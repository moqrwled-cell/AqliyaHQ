import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  AlertTriangle,
  ShieldCheck,
  Users,
  Terminal,
} from 'lucide-react';
import {
  NEXUS_PRODUCT_FACTS,
  type FounderSettings,
  type LeadNote,
  type NexusTask,
} from '../../data/nexusKnowledge';

interface NexusStatusViewProps {
  settings: FounderSettings;
  tasks: NexusTask[];
  leads: LeadNote[];
  onChangeTasks: (tasks: NexusTask[]) => void;
  onChangeLeads: (leads: LeadNote[]) => void;
}

const LEAD_STATUS_META: Record<LeadNote['status'], { label: string; color: string }> = {
  contacted: { label: 'تم التواصل', color: 'text-zinc-300 bg-white/10' },
  replied: { label: 'ردّ', color: 'text-cyan-300 bg-cyan-500/15' },
  demo_sent: { label: 'أُرسل الديمو', color: 'text-amber-300 bg-amber-500/15' },
  testimonial: { label: 'أعطى تقييم', color: 'text-purple-300 bg-purple-500/15' },
  closed: { label: 'اشترى 🎉', color: 'text-emerald-300 bg-emerald-500/20' },
  pass: { label: 'غير مهتم', color: 'text-rose-300 bg-rose-500/15' },
};

export const NexusStatusView: React.FC<NexusStatusViewProps> = ({
  settings,
  tasks,
  leads,
  onChangeTasks,
  onChangeLeads,
}) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [leadName, setLeadName] = useState('');
  const [leadFirm, setLeadFirm] = useState('');
  const [leadChannel, setLeadChannel] = useState<LeadNote['channel']>('linkedin');
  const [leadNote, setLeadNote] = useState('');
  const [showAddLead, setShowAddLead] = useState(false);

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  const toggleTask = (id: string) => {
    onChangeTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onChangeTasks([
      {
        id: `t-${Date.now()}`,
        title: newTaskTitle.trim(),
        group: 'sales',
        done: false,
      },
      ...tasks,
    ]);
    setNewTaskTitle('');
  };

  const deleteTask = (id: string) => {
    onChangeTasks(tasks.filter((t) => t.id !== id));
  };

  const addLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim()) return;
    onChangeLeads([
      {
        id: `l-${Date.now()}`,
        name: leadName.trim(),
        firm: leadFirm.trim() || undefined,
        channel: leadChannel,
        status: 'contacted',
        note: leadNote.trim(),
        updatedAt: new Date().toISOString().slice(0, 10),
      },
      ...leads,
    ]);
    setLeadName('');
    setLeadFirm('');
    setLeadNote('');
    setShowAddLead(false);
  };

  const updateLeadStatus = (id: string, status: LeadNote['status']) => {
    onChangeLeads(
      leads.map((l) =>
        l.id === id ? { ...l, status, updatedAt: new Date().toISOString().slice(0, 10) } : l
      )
    );
  };

  const deleteLead = (id: string) => {
    onChangeLeads(leads.filter((l) => l.id !== id));
  };

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/[0.07] bg-[#0b0f17] flex-shrink-0 text-right">
        <h1 className="text-sm font-bold text-white">أين وصل Nexus ContractGuard؟</h1>
        <p className="text-[11px] text-zinc-400">
          آخر تحديث: {NEXUS_PRODUCT_FACTS.lastUpdated} • الكوميت{' '}
          <span className="font-mono text-emerald-400">{NEXUS_PRODUCT_FACTS.latestCommit}</span>
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-4 space-y-4">
        {/* Snapshot Metrics */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3">
            <span className="text-[11px] text-zinc-400 block">اختبار 150 عقداً</span>
            <span className="text-lg font-bold text-emerald-400 font-mono">1205/1205</span>
          </div>
          <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3">
            <span className="text-[11px] text-zinc-400 block">عقود SEC حقيقية</span>
            <span className="text-lg font-bold text-white font-mono">24 / 24</span>
          </div>
          <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3">
            <span className="text-[11px] text-zinc-400 block">الباقة الفردية (Solo)</span>
            <span className="text-base font-bold text-white font-mono">$199 مرة واحدة</span>
          </div>
          <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3">
            <span className="text-[11px] text-zinc-400 block">باقة المكتب (5 مقاعد)</span>
            <span className="text-base font-bold text-white font-mono">$299 مرة واحدة</span>
          </div>
        </div>

        {/* Quick Copy Links */}
        <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3.5 space-y-2">
          <h2 className="text-xs font-bold text-white">الروابط الرسمية السريعة</h2>
          {[
            { id: 'demo', label: 'رابط الديمو المجاني', value: settings.demoUrl, isUrl: true },
            { id: 'email', label: 'بريد الدعم الرسمي', value: settings.senderEmail, isUrl: false },
            { id: 'aba', label: 'الصياغة القانونية المعتمدة (Rule 1.6)', value: NEXUS_PRODUCT_FACTS.abaCompliantPhrase, isUrl: false },
          ].map((item) => (
            <div key={item.id} className="p-2.5 rounded-xl bg-black/40 border border-white/[0.05] space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => copy(item.id, item.value)}
                    className="text-[11px] text-emerald-400 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/10"
                  >
                    {copiedId === item.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedId === item.id ? 'نُسخ' : 'نسخ'}</span>
                  </button>
                  {item.isUrl && (
                    <a
                      href={item.value}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1 text-zinc-400 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
                <span className="text-[11px] text-zinc-400 font-semibold">{item.label}</span>
              </div>
              <p dir="ltr" className="text-[11px] text-zinc-200 font-mono break-all selectable-text">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Actionable Remaining Checklist */}
        <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-emerald-400">
              {doneCount} / {tasks.length} مكتمل
            </span>
            <h2 className="text-xs font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>ما تبقّى علينا فعلاً (بدون وهم)</span>
            </h2>
          </div>

          <form onSubmit={addTask} className="flex gap-2">
            <button
              type="submit"
              className="px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center justify-center"
              title="إضافة مهمة"
            >
              <Plus className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="أضف مهمة جديدة للشركة..."
              className="flex-1 rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-emerald-500/50"
            />
          </form>

          <div className="space-y-1.5">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`flex items-start gap-2.5 p-2.5 rounded-xl border transition-colors ${
                  task.done
                    ? 'bg-emerald-500/[0.05] border-emerald-500/20'
                    : 'bg-black/30 border-white/[0.05]'
                }`}
              >
                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-zinc-600 hover:text-rose-400 p-0.5 flex-shrink-0"
                  title="حذف"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => toggleTask(task.id)}
                  className="flex-1 flex items-start gap-2 text-right"
                >
                  <span className={`text-xs leading-snug flex-1 ${task.done ? 'line-through text-zinc-500' : 'text-zinc-100'}`}>
                    {task.title}
                  </span>
                  {task.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-4 w-4 text-zinc-500 flex-shrink-0 mt-0.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Lightweight Lead & Reply Tracker */}
        <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowAddLead((v) => !v)}
              className="text-[11px] font-bold text-emerald-400 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25"
            >
              {showAddLead ? 'إغلاق' : '+ تسجيل محامٍ'}
            </button>
            <h2 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Users className="h-4 w-4 text-cyan-400" />
              <span>متابعة الردود والعملاء ({leads.length})</span>
            </h2>
          </div>

          {showAddLead && (
            <form onSubmit={addLead} className="space-y-2 p-3 rounded-xl bg-black/40 border border-white/[0.06]">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="اسم المحامي *"
                  required
                  className="rounded-lg bg-[#111620] border border-white/10 px-2.5 py-1.5 text-xs text-white outline-none"
                />
                <input
                  type="text"
                  value={leadFirm}
                  onChange={(e) => setLeadFirm(e.target.value)}
                  placeholder="المكتب (اختياري)"
                  className="rounded-lg bg-[#111620] border border-white/10 px-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
              <select
                value={leadChannel}
                onChange={(e) => setLeadChannel(e.target.value as LeadNote['channel'])}
                className="w-full rounded-lg bg-[#111620] border border-white/10 px-2.5 py-1.5 text-xs text-white outline-none"
              >
                <option value="linkedin" className="bg-[#111620]">LinkedIn</option>
                <option value="email" className="bg-[#111620]">Email</option>
                <option value="partner" className="bg-[#111620]">صانع محتوى / شريك</option>
                <option value="press" className="bg-[#111620]">صحافة</option>
              </select>
              <input
                type="text"
                value={leadNote}
                onChange={(e) => setLeadNote(e.target.value)}
                placeholder="ملاحظة (مثال: طلب رابط الديمو أو مهتم)"
                className="w-full rounded-lg bg-[#111620] border border-white/10 px-2.5 py-1.5 text-xs text-white outline-none"
              />
              <button
                type="submit"
                className="w-full py-1.5 rounded-lg bg-emerald-500 text-black font-bold text-xs"
              >
                حفظ في السجل
              </button>
            </form>
          )}

          {leads.length === 0 ? (
            <p className="text-[11px] text-zinc-500 text-center py-2">
              لا يوجد محامون مسجلون بعد — سجّل أي محامٍ يرد عليك ليتذكره المساعد تلقائياً.
            </p>
          ) : (
            <div className="space-y-2">
              {leads.map((lead) => (
                <div key={lead.id} className="p-2.5 rounded-xl bg-black/30 border border-white/[0.05] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => deleteLead(lead.id)}
                        className="text-zinc-600 hover:text-rose-400"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                      <select
                        value={lead.status}
                        onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadNote['status'])}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border-0 outline-none ${LEAD_STATUS_META[lead.status].color}`}
                      >
                        {Object.entries(LEAD_STATUS_META).map(([k, m]) => (
                          <option key={k} value={k} className="bg-[#111620] text-white">
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-white">{lead.name}</span>
                      {lead.firm && <span className="text-[11px] text-zinc-400 mr-1">({lead.firm})</span>}
                    </div>
                  </div>
                  {lead.note && <p className="text-[11px] text-zinc-300 leading-snug">{lead.note}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SMTP Rate Limit Quick Reference */}
        <div className="rounded-2xl bg-amber-500/[0.07] border border-amber-500/25 p-3.5 space-y-2">
          <h2 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4" />
            <span>ملخص حد الإرسال (Namecheap SMTP 554 5.7.1)</span>
          </h2>
          <ul className="space-y-1 text-[11px] text-zinc-200 list-disc pr-4 leading-relaxed">
            {NEXUS_PRODUCT_FACTS.smtpRateLimitNote.fix.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>

        {/* Latest Completed Engineering Summary */}
        <div className="rounded-2xl bg-[#111620] border border-white/[0.08] p-3.5 space-y-2">
          <h2 className="text-xs font-bold text-white flex items-center gap-1.5">
            <Terminal className="h-4 w-4 text-emerald-400" />
            <span>آخر ما تم إنجازه في الأداة</span>
          </h2>
          <ul className="space-y-1 text-[11px] text-zinc-300 list-disc pr-4 leading-relaxed">
            {NEXUS_PRODUCT_FACTS.testingBenchmarks.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
