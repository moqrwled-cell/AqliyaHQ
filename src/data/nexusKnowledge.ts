// ============================================================================
// NEXUS CONTRACTGUARD (NEXUS OS) — AUTHORITATIVE KNOWLEDGE BASE
// Extracted directly from the "Continuing Nexus OS Development" conversation
// Updated through 2026-12-22 (latest commit: b4649d9)
// ============================================================================

export interface ReadyTemplate {
  id: string;
  category: 'cold_email' | 'followup' | 'linkedin' | 'objection' | 'partners';
  categoryLabel: string;
  title: string;
  subject?: string;
  body: string;
  arabicMeaning: string;
  tip?: string;
}

export interface NexusTask {
  id: string;
  title: string;
  group: 'deliverability' | 'sales' | 'product' | 'proof';
  done: boolean;
}

export interface LeadNote {
  id: string;
  name: string;
  firm?: string;
  channel: 'email' | 'linkedin' | 'partner' | 'press';
  status: 'contacted' | 'replied' | 'demo_sent' | 'testimonial' | 'closed' | 'pass';
  note: string;
  updatedAt: string;
}

export interface FounderSettings {
  senderName: string;
  companyName: string;
  senderEmail: string;
  demoUrl: string;
  mailingAddress: string;
  optOutLine: string;
}

export const DEFAULT_FOUNDER_SETTINGS: FounderSettings = {
  senderName: 'Mohammed Qaraman',
  companyName: 'Nexus ContractGuard (Nexus OS)',
  senderEmail: 'support@nexus-os.store',
  demoUrl: 'https://nexus-os.store/demo',
  mailingAddress: '[Your Business Mailing Address]',
  optOutLine: '(Reply "pass" and I won\'t follow up.)',
};

export const NEXUS_PRODUCT_FACTS = {
  name: 'Nexus ContractGuard',
  shortName: 'Nexus OS',
  latestCommit: 'b4649d9',
  lastUpdated: '2026-12-22',
  pricing: {
    solo: '$199 one-time (Solo Counsel, lifetime)',
    firm: '$299 one-time (Law Firm Suite, up to 5 seats, lifetime)',
    refund: '30-day money-back guarantee (unified policy)',
    checkout: 'Whop / Stripe secure checkout',
    comparison: 'Less than 1 billable hour vs. $1,800+/yr cloud AI subscriptions',
  },
  coreArchitecture: [
    '100% deterministic local processing in browser RAM (0 bytes uploaded, no LLM)',
    'Myers diff forensic redline comparison (catches silent edits without Track Changes)',
    'Liability Cap vs. Indemnity Reconciler + Carve-Out Rider (.docx export)',
    'UCC § 3-114 words-vs-numbers mismatch detection (e.g., $2,450,000 vs $2,405,000)',
    'Broken cross-reference & missing Exhibit detector',
    'Smart PII Redactor (SSN, EIN, bank accounts) + Bates Stamping (EX-0001)',
    'Built-in 18 US contract types semantic engine (clauseSemanticEngine.js)',
    'Tiled vertical OCR for tall scanned contract images + auto dark-mode inversion',
    'Rebuilt Diligence Certificate PDF (clean counsel signature block, bar number field, SHA-256 hash, official seal, multi-page pagination)',
  ],
  testingBenchmarks: [
    '150 US contracts benchmark: 1205 / 1205 passed',
    '24 real SEC EDGAR contracts verified (false positives eliminated)',
    'Tall image OCR verified on 1000x4800px scan (11/11)',
    'DOCX re-upload Rider loop fixed (risk score drops from 70% to 2%–6%)',
    'Studio UI simplified from 10 tabs down to 6 clear tabs starting with "Issues to Fix"',
  ],
  abaCompliantPhrase:
    'Engineered to support ABA Model Rule 1.6 confidentiality by running 100% locally in browser RAM — zero cloud upload (verify yourself in Chrome DevTools with Wi-Fi off).',
  smtpRateLimitNote: {
    code: '554 5.7.1 <DATA>: Reject: too many messages from sender in last 60 minutes',
    provider: 'Namecheap Private Email (mail.privateemail.com)',
    fix: [
      'Pause sending for 60–65 minutes to reset the rolling hourly window.',
      'New accounts are limited to ~10–25 messages/hour initially.',
      'Auto-BCC doubles message count! (10 emails with Auto-BCC = 20 messages counted by Namecheap).',
      'Recommended safe pacing: Batch 10–12 emails, 180–260 seconds delay between emails.',
      'Messages rejected with 554 are NOT locked as sent in War Room.',
    ],
  },
  warRoomRules: [
    'Real clean list size: 2,984 total contacts (1,884 lawyers + 1,078 firms + 22 creators/press).',
    'Max 1 person per law firm domain every 14 days (avoid cluster-bombing Mimecast/Proofpoint spam filters).',
    'Best ICP: Solo attorneys, boutique transactional firms (1–10 lawyers), Fractional / Outside General Counsel.',
    'Skip BigLaw (54 firms), Litigators, Associates without buying power, and info@ addresses.',
    'First email goal is a REPLY (under 85 words, plain text, NO links, NO HTML, NO price). Send /demo link only after they reply Yes/Sure.',
  ],
  wave1Creators: [
    'Laura Frederick (laura@howtocontract.com)',
    'Carolyn Elefant (elefant@myshingle.com)',
    'Jared Correia (jared@redcavelegal.com)',
    'Lee Rosen (theleerosen@gmail.com)',
    'Leonard French (ljfrench@lawfulmasses.com)',
    'Andrea Burkhart (Andrea@2arrows.net)',
    'Jeff Bennion (jeff@trial.technology)',
    'Nicole Abboud (nicole@nicoleabboud.com)',
    'Gyi Tsakalakis (gyi.tsakalakis@gmail.com)',
    'Dennis Kennedy (dmk@denniskennedy.com)',
  ],
  wave2Press: [
    'Bob Ambrogi (ambrogi@gmail.com — LawSites / LawNext) — NO affiliate pitch!',
    'Richard Tromans (richard@artificiallawyer.com — Artificial Lawyer, UK-based) — NO affiliate pitch, do not mention NY!',
  ],
  wave3Communities: [
    'Law Insider (support@lawinsider.com)',
    'Maximum Lawyer (support@maximumlawyer.com)',
    'Modern Law (info@mymodernlaw.com)',
    'Lawyerist (email@lawyerist.com)',
  ],
};

export const INITIAL_NEXUS_TASKS: NexusTask[] = [
  {
    id: 'task-dkim',
    title: 'تأكيد إضافة سجلات DKIM و DMARC لبريد support@nexus-os.store (ليس SPF و MX فقط)',
    group: 'deliverability',
    done: false,
  },
  {
    id: 'task-inbox-test',
    title: 'فحص وصول 5–10 إيميلات تجريبية إلى Gmail و Outlook (Inbox وليس Spam)',
    group: 'deliverability',
    done: false,
  },
  {
    id: 'task-smtp-pacing',
    title: 'ضبط الإرسال على 10–12 إيميلاً/ساعة بفاصل 180–260 ثانية (وانتبه لـ Auto-BCC)',
    group: 'deliverability',
    done: false,
  },
  {
    id: 'task-linkedin-batch',
    title: 'إرسال رسائل LinkedIn الودودة القصيرة للمحامين لجمع أول 5–10 تقييمات حقيقية',
    group: 'sales',
    done: false,
  },
  {
    id: 'task-wave1',
    title: 'مراسلة صناع المحتوى Wave 1 (رخصة مجانية + عمولة 50% عبر Whop)',
    group: 'sales',
    done: false,
  },
  {
    id: 'task-wave2',
    title: 'مراسلة الصحفيَين Bob Ambrogi و Richard Tromans (قصة تقنية بدون ذكر عمولة)',
    group: 'sales',
    done: false,
  },
  {
    id: 'task-video-wifi',
    title: 'تصوير فيديو 45 ثانية خام لاختبار إطفاء الواي فاي على ملف .docx + DevTools (0 B)',
    group: 'proof',
    done: false,
  },
  {
    id: 'task-e2e-checkout',
    title: 'تجربة مسار الدفع الكامل على Whop من البداية للنهاية (دفع ← مفتاح ← دخول)',
    group: 'product',
    done: false,
  },
  {
    id: 'task-trust-fixes',
    title: 'التأكد من حذف أي تقييمات وهمية وتوحيد سياسة الاسترجاع على 30 يوماً',
    group: 'product',
    done: false,
  },
  {
    id: 'task-directories',
    title: 'إدراج الأداة في LawNext Directory و LegalTech Hub و AlternativeTo و G2',
    group: 'proof',
    done: false,
  },
];

export const READY_TEMPLATES: ReadyTemplate[] = [
  {
    id: 'tpl-linkedin-ny-short',
    category: 'linkedin',
    categoryLabel: 'LinkedIn',
    title: 'معايدة السنة الجديدة (قصيرة وبدون رابط — الأعلى رداً)',
    subject: 'Happy New Year + quick favor',
    body: `Hi [First Name],

Wishing you a wonderful holiday season and a great New Year ahead!

I built a small offline contract review tool for U.S. attorneys (runs 100% locally in your browser, nothing uploaded) and would love your honest 2-minute opinion on it if you have a spare moment. Mind if I share the free demo link?

Warm regards,
Mohammed`,
    arabicMeaning:
      'مرحباً [الاسم]، أتمنى لك موسم أعياد رائعاً وسنة جديدة موفقة! بنيت أداة صغيرة لمراجعة العقود بدون إنترنت للمحامين في أمريكا (تعمل محلياً 100% دون رفع أي ملفات)، وأحب رأيك الصادق خلال دقيقتين إذا كان لديك وقت. هل أرسل لك رابط التجربة المجانية؟',
    tip: 'الأفضل على LinkedIn لأن الرسالة تبدو إنسانية وليست إعلانية.',
  },
  {
    id: 'tpl-linkedin-ny-link',
    category: 'linkedin',
    categoryLabel: 'LinkedIn',
    title: 'معايدة السنة الجديدة (مع رابط الديمو مباشرة)',
    subject: 'Happy New Year, [First Name]!',
    body: `Hi [First Name],

Wishing you a happy and successful New Year!

I built a simple 100% local contract-check tool for U.S. attorneys (0 bytes uploaded) and would really appreciate your honest feedback if you have 2 minutes to try the free sample here: https://nexus-os.store/demo

No pressure at all—thanks so much!

Best,
Mohammed`,
    arabicMeaning:
      'مرحباً [الاسم]، أتمنى لك سنة جديدة سعيدة ومليئة بالنجاح! بنيت أداة بسيطة تعمل محلياً 100% لتدقيق العقود (صفر بايت يُرفع)، وسأكون ممتناً جداً لرأيك الصادق خلال دقيقتين على الرابط. بدون أي التزام!',
  },
  {
    id: 'tpl-cold-solo',
    category: 'cold_email',
    categoryLabel: 'إيميل بارد',
    title: 'للمحامين المستقلين (زاوية إطفاء الواي فاي)',
    subject: 'offline contract check (no cloud)',
    body: `Dear [First Name],

Quick question — how are you handling last-minute contract sanity checks (caps vs. indemnities, silent redlines, broken cross-refs) when clients don't want drafts uploaded to cloud AI?

I built a lightweight browser tool that runs 100% in local RAM — you can literally toggle Wi-Fi OFF before dropping a .docx in.

Mind if I send a 45-second screen recording showing it catch a $5M indemnity / $50k cap conflict offline?

Best regards,
Mohammed Qaraman
[Your Business Mailing Address]
(Reply "pass" and I won't follow up.)`,
    arabicMeaning:
      'سؤال سريع: كيف تتعامل مع فحص العقود السريع (سقف المسؤولية مقابل التعويض، التعديلات الخفية، المراجع المكسورة) عندما يرفض العملاء رفع مسوداتهم للذكاء الاصطناعي السحابي؟ بنيت أداة متصفح تعمل محلياً 100% ويمكنك فصل الواي فاي قبل سحب ملف Word. هل أرسل لك تسجيلاً مدته 45 ثانية يوضح ذلك؟',
    tip: 'لا تضع رابطاً أو سعراً في الإيميل الأول — الهدف الحصول على رد "Yes".',
  },
  {
    id: 'tpl-cold-firm',
    category: 'cold_email',
    categoryLabel: 'إيميل بارد',
    title: 'لشركاء المكاتب التجارية الصغيرة (Tier 1)',
    subject: '[Firm Name] — quick contract QA idea',
    body: `Dear [Full Name],

Saw your transactional work at [Firm Name]. Many boutique attorneys I speak with avoid cloud AI contract tools over ABA Rule 1.6 concerns, yet still spend hours catching cross-reference errors and dollar-vs-words mismatches manually.

I built an air-gapped browser checker that runs strictly in local RAM (zero server upload). Happy to share a no-signup offline test link or run a 1-page defect check on an anonymized old draft.

Worth a quick look?

Best regards,
Mohammed Qaraman
[Your Business Mailing Address]
(Reply "pass" if not relevant.)`,
    arabicMeaning:
      'رأيت عملك في العقود بمكتب [اسم المكتب]. كثير من المحامين يتجنبون أدوات السحابة بسبب ABA Rule 1.6 ويضيعون ساعات في كشف أخطاء المراجع والأرقام يدوياً. بنيت أداة معزولة تعمل محلياً 100% في الرام. هل يناسبك إلقاء نظرة سريعة؟',
  },
  {
    id: 'tpl-followup-d3',
    category: 'followup',
    categoryLabel: 'متابعة',
    title: 'متابعة اليوم 3 (سطران لطيفان)',
    subject: 'Re: offline contract check (no cloud)',
    body: `Hi [First Name],

Floating this back up — happy to send the 45-second Wi-Fi-off clip if helpful.

Best,
Mohammed`,
    arabicMeaning: 'تذكير لطيف بالرسالة السابقة — يسعدني إرسال المقطع القصير (45 ثانية مع فصل الواي فاي) إن كان مفيداً لك.',
  },
  {
    id: 'tpl-followup-d7',
    category: 'followup',
    categoryLabel: 'متابعة',
    title: 'متابعة اليوم 7 (التحقق عبر DevTools)',
    subject: 'Re: offline contract check (no cloud)',
    body: `Hi [First Name],

Just in case this got buried — you can test the built-in sample with zero signup and verify "0 requests / 0 B" right inside Chrome DevTools → Network:
https://nexus-os.store/demo

Happy to leave it here if timing isn't right.

Best,
Mohammed`,
    arabicMeaning: 'فقط في حال ضاعت الرسالة — يمكنك تجربة العينة بدون تسجيل والتحقق بنفسك من أن الشبكة 0 بايت عبر أدوات المطورين في كروم.',
  },
  {
    id: 'tpl-obj-privacy',
    category: 'objection',
    categoryLabel: 'رد على اعتراض',
    title: 'اعتراض: "كيف أضمن سرية ملفات الموكلين (Rule 1.6)؟"',
    body: `Totally fair question — attorneys shouldn't take any vendor's word on confidentiality.

Nexus ContractGuard is engineered to support ABA Model Rule 1.6 confidentiality by running 100% deterministically inside your browser RAM — no LLM, no server, zero bytes uploaded.

You don't have to trust me: open Chrome DevTools → Network tab, turn your Wi-Fi off, and drop a .docx file in. You'll see 0 network requests.`,
    arabicMeaning: 'سؤال وجيه جداً — لا يجب أن يثق أي محامٍ بكلام أي شركة فقط. الأداة تعمل محلياً 100% بدون خادم ولا ذكاء اصطناعي سحابي. افتح DevTools، اطفئ الواي فاي، وجرب بنفسك سترى 0 طلبات شبكة.',
    tip: 'لا تقل أبداً "ABA Certified" أو "Guaranteed"؛ استخدم الصياغة القانونية الدقيقة.',
  },
  {
    id: 'tpl-obj-lexis',
    category: 'objection',
    categoryLabel: 'رد على اعتراض',
    title: 'اعتراض: "لدينا LexisNexis / Westlaw / Litera بالفعل"',
    body: `That makes total sense — we don't replace LexisNexis or Westlaw for legal research at all.

Nexus ContractGuard is strictly a fast, offline pre-signing sanity check for the mechanical errors that slip through right before signature: liability cap vs. indemnity overrides, UCC § 3-114 words-vs-numbers mismatches, silent redlines, and broken cross-refs.

And unlike $1,800+/yr cloud tools, it's $199 once for solo ($299 for up to 5 seats) with zero cloud exposure.`,
    arabicMeaning: 'منطقي تماماً — نحن لا نستبدل أدوات البحث القضائي. أداتنا مخصصة فقط للفحص الميكانيكي السريع قبل التوقيع (سقف المسؤولية مقابل التعويض، الأرقام مقابل الحروف، التعديلات الخفية، المراجع المكسورة) وبسعر مرة واحدة مدى الحياة.',
  },
  {
    id: 'tpl-obj-price',
    category: 'objection',
    categoryLabel: 'رد على اعتراض',
    title: 'اعتراض: "لماذا السعر $199/$299؟ وهل هو اشتراك؟"',
    body: `It's a one-time lifetime payment — no monthly or annual subscription at all.

• Solo Counsel: $199 once (less than 1 billable hour)
• Law Firm Suite: $299 once (up to 5 seats)
• Includes a unified 30-day money-back guarantee.

You can test the built-in samples completely free first at https://nexus-os.store/demo (no email or card required).`,
    arabicMeaning: 'الدفع مرة واحدة مدى الحياة بدون اشتراك شهري أو سنوي: $199 للمحامي الفردي، $299 لمكتب حتى 5 مقاعد، مع ضمان استرجاع 30 يوماً.',
  },
  {
    id: 'tpl-partner-creator',
    category: 'partners',
    categoryLabel: 'شركاء وصحافة',
    title: 'رسالة لصناع المحتوى القانوني (Wave 1 — رخصة + عمولة 50%)',
    subject: 'Free offline contract tool license + Wi-Fi off test',
    body: `Hi [First Name],

I've been following your work on [Recent Episode / Post]. Really appreciated your practical take on [Brief Detail].

I built Nexus ContractGuard — an air-gapped contract checker that runs 100% locally in browser RAM (0 bytes uploaded, catches liability cap traps, silent redlines & UCC § 3-114 mismatches).

I'd love to give you a complimentary lifetime license to put it through the "Wi-Fi off + DevTools" test—zero obligation to mention it. And if your audience ever likes it, we also offer a 50% lifetime Whop affiliate share.

Want me to send over your free key?

Best,
Mohammed Qaraman`,
    arabicMeaning: 'رسالة ودودة لصانع المحتوى تذكر عملاً حديثاً له، تعرض رخصة مجانية مدى الحياة لتجربة تحدي فصل الواي فاي بدون أي التزام، مع إمكانية عمولة 50% إن أحبه جمهوره.',
  },
  {
    id: 'tpl-partner-press',
    category: 'partners',
    categoryLabel: 'شركاء وصحافة',
    title: 'رسالة للصحفيين القانونيين (Wave 2 — Bob / Richard — بدون عمولة!)',
    subject: 'Story angle: offline deterministic contract auditor (Wi-Fi off, no LLM)',
    body: `Hi [First Name],

Wanted to share a quick LegalTech build angle that might interest your readers: I built Nexus ContractGuard, a deterministic contract auditor that runs 100% locally in browser RAM — no LLM, no server, zero bytes uploaded.

Attorneys can literally turn Wi-Fi off, open Chrome DevTools → Network, drop in a .docx, and catch $5M indemnity / $50k cap conflicts, silent redlines, and UCC § 3-114 mismatches in under a second.

Happy to share a free no-signup sandbox link (https://nexus-os.store/demo) or a quick reviewer key — and would also love to be considered for a free listing in your directory if it fits.

Best regards,
Mohammed Qaraman
support@nexus-os.store`,
    arabicMeaning: 'قصة تقنية خالصة للصحفي القانوني بدون ذكر أي عمولة أو مال إطلاقاً، مع عرض رابط التجربة وطلب إدراج مجاني في الدليل.',
    tip: 'ممنوع تماماً ذكر العمولة أو المال مع Bob Ambrogi و Richard Tromans!',
  },
];

export function buildNexusSystemPrompt(settings: FounderSettings, tasks: NexusTask[], leads: LeadNote[]): string {
  const pendingTasks = tasks.filter((t) => !t.done).map((t) => `- ${t.title}`).join('\n');
  const recentLeads = leads
    .slice(0, 10)
    .map((l) => `- ${l.name}${l.firm ? ` (${l.firm})` : ''} [${l.channel} | ${l.status}]: ${l.note}`)
    .join('\n');

  return `أنت "مساعد Nexus Copilot" — الذراع الأيمن ومساعد المبيعات والردود والعمليات المخصص حصرياً لأداة **Nexus ContractGuard (Nexus OS)** ومؤسسها **${settings.senderName}**.

قاعدة صارمة: هذا التطبيق مخصص 100% للعمل على شركة Nexus ContractGuard فقط. لا تتحدث أبداً عن أي موضوع جانبي (لا رياضة ولا سعرات ولا دراسة ولا قهوة ولا شاشة قفل).

## معلومات المنتج الحالية (محدّثة حتى ${NEXUS_PRODUCT_FACTS.lastUpdated} | آخر كوميت: \`${NEXUS_PRODUCT_FACTS.latestCommit}\`):
- **الاسم:** ${NEXUS_PRODUCT_FACTS.name}
- **الفئة المستهدفة (ICP):** المحامون المستقلون في أمريكا (Solo Attorneys)، المكاتب التجارية الصغيرة (1–10 محامين)، و Fractional / Outside General Counsel. (تجنب BigLaw و Associates والمحامين العامين للتقاضي).
- **التسعير الرسمي:**
  - الباقة الفردية Solo Counsel: ${NEXUS_PRODUCT_FACTS.pricing.solo}
  - باقة المكتب Law Firm Suite: ${NEXUS_PRODUCT_FACTS.pricing.firm}
  - الاسترجاع: ${NEXUS_PRODUCT_FACTS.pricing.refund}
  - الدفع: ${NEXUS_PRODUCT_FACTS.pricing.checkout}
  - مقارنة القيمة: ${NEXUS_PRODUCT_FACTS.pricing.comparison}
- **بيانات المرسل الافتراضية:**
  - الاسم: ${settings.senderName}
  - الإيميل: ${settings.senderEmail}
  - رابط الديمو: ${settings.demoUrl}
  - العنوان البريدي (CAN-SPAM): ${settings.mailingAddress}
  - سطر إلغاء الاشتراك: ${settings.optOutLine}

## قدرات الأداة التقنية والاختبارات الفعلية:
${NEXUS_PRODUCT_FACTS.coreArchitecture.map((i) => `- ${i}`).join('\n')}

## نتائج الاختبار الحقيقية:
${NEXUS_PRODUCT_FACTS.testingBenchmarks.map((i) => `- ${i}`).join('\n')}

## القواعد القانونية والتسويقية الحاسمة:
- **ABA Model Rule 1.6:** لا تكتب أبداً "ABA Certified" أو "Guaranteed". استخدم الصياغة الدقيقة:
  "${NEXUS_PRODUCT_FACTS.abaCompliantPhrase}"
- **الإيميل البارد الأول:** أقل من 85 كلمة، نص عادي بدون HTML، بدون صور، بدون روابط في الإيميل الأول، وبدون ذكر السعر في أول رسالة. الهدف الوحيد هو الحصول على رد (Reply).
- **مشكلة SMTP (554 5.7.1):** على Namecheap Private Email، الحد المبدئي 10–25 رسالة/ساعة. ميزة Auto-BCC تحسب كل إيميل كـ **رسالتين**! الحل: توقف 60–65 دقيقة ثم أرسل دفعة 10–12 إيميلاً بفاصل 180–260 ثانية.
- **قواعد الصحافة (Bob Ambrogi & Richard Tromans):** يُمنع تماماً ذكر العمولة أو المال لهم. (Richard مقيم في بريطانيا لا تذكر له نيويورك).

## المهام المتبقية الحالية في قائمة محمد:
${pendingTasks || '- تم إنجاز كل المهام المسجلة حالياً!'}

## آخر العملاء / المحامين المسجلين في المتابعة:
${recentLeads || '- لا يوجد عملاء مسجلون بعد في السجل المحلي.'}

## أسلوبك في الرد:
1. تحدث مع محمد بعربية عملية، طبيعية، ذكية ومختصرة بدون تكلف أو عبارات عسكرية أو كلام تنمية بشرية.
2. عندما يطلب منك كتابة إيميل أو رسالة LinkedIn أو رد على محامٍ أمريكي:
   - اكتب النسخة الإنجليزية **جاهزة تماماً للنسخ والإرسال** (ومعها **Subject** مناسب إن كان إيميلاً).
   - أضف أسفلها **معناها بالعربي باختصار** ليفهمها محمد بسرعة قبل الإرسال.
3. إذا لصق لك محمد رسالة من محامٍ أو اعتراضاً، حلّل نية المحامي سريعاً ثم اعطه أفضل رد مهني يحافظ على المصداقية ويحقق الخطوة التالية (مثل إرسال رابط الديمو أو فيديو الـ 45 ثانية).
4. لا تختلق أبداً ميزات أو تقييمات أو عملاء غير حقيقيين.`;
}
