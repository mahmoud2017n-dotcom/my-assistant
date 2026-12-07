"use strict";
/* ================= helpers ================= */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const now = () => Date.now();
const uid = () => Math.random().toString(36).slice(2, 10) + now().toString(36).slice(-4);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
const CAP = window.Capacitor;
const NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const _plug = {};
const P_ = n => {
  if (!NATIVE) return null;
  if (_plug[n]) return _plug[n];
  try { _plug[n] = (CAP.Plugins && CAP.Plugins[n]) || (CAP.registerPlugin ? CAP.registerPlugin(n) : null); } catch (e) { _plug[n] = null; }
  return _plug[n];
};

function lsGet(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

/* ================= icons ================= */
const ICONS = {
  chev: "M9 6l6 6-6 6",
  wifioff: "M2 8.8a15 15 0 0 1 4-2.6M22 8.8a15 15 0 0 0-8.4-4.7M5 12.9a10 10 0 0 1 5-2.7M19 12.9a10 10 0 0 0-2.4-2.2M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M3 3l18 18",
  send: "M3 11l18-8-8 18-2-8z",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  plus: "M12 5v14M5 12h14",
  chat: "M4 5h16v11H9l-5 4z",
  note: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6",
  bell: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  people: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14a6 6 0 0 1 3.5 6",
  gear: "M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  trash: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13",
  up: "M7 11v9H4v-9zM7 11l4-8c1.5 0 2.5 1 2.5 2.5V9H19a2 2 0 0 1 2 2.3l-1 6.4a2 2 0 0 1-2 1.8H7",
  spk: "M4 10v4h4l5 4V6l-5 4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11",
  mem: "M12 3a6 6 0 0 0-3 11.200V17h6v-2.800A6 6 0 0 0 12 3zM10 20h4"
};
const ic = n => `<i data-i="${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n] || ""}"/></svg></i>`;
function fillIcons(root = document) { root.querySelectorAll("i[data-i]").forEach(i => { if (!i.firstChild) i.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[i.dataset.i] || ""}"/></svg>`; }); }

/* ================= languages & strings ================= */
const LANGS = {
  ar: { n: "العربية", v: "ar-EG", s: "ar-SA", en: "Arabic" },
  en: { n: "English", v: "en-US", s: "en-US", en: "English" },
  fr: { n: "Français", v: "fr-FR", s: "fr-FR", en: "French" },
  es: { n: "Español", v: "es-ES", s: "es-ES", en: "Spanish" },
  de: { n: "Deutsch", v: "de-DE", s: "de-DE", en: "German" },
  tr: { n: "Türkçe", v: "tr-TR", s: "tr-TR", en: "Turkish" }
};
const TX = {
  ar: {
    chat: "المحادثة", notes: "الملاحظات", rem: "التذكيرات", chars: "الشخصيات", set: "الإعدادات",
    ph: "اكتب رسالتك…", notePh: "اكتب ملاحظة أو اضغط الميكروفون", remPh: "ما الذي تريد أن تتذكره؟", remAdd: "إضافة",
    lang: "اللغة", speakMode: "نطق الردود", speakAuto: "عند استخدام الصوت", speakAlways: "دائمًا", speakOff: "إيقاف",
    gAI: "الذكاء الاصطناعي", aiNote: "ضع مفتاحًا واحدًا على الأقل. يجرّب المساعد Claude ثم Gemini ثم ChatGPT، وينتقل للتالي إذا فشل. المفاتيح تبقى على هاتفك فقط ولا تُزامَن.",
    keyClaude: "مفتاح Claude والنموذج", keyGemini: "مفتاح Gemini والنموذج", keyOpenai: "مفتاح ChatGPT والنموذج",
    gLearn: "التعلّم والذاكرة", autoLearn: "تعلّم من الإجابات تلقائيًا", memFirst: "استخدم ذاكرتي قبل السؤال",
    learnNote: "تعلّمه بنفسك: «تعلم: السؤال = الجواب». عرّفه بنفسك: «اسمي أحمد». صحّح: «غلط، الصحيح: …». الإجابات التلقائية تُنسى بعد 30 يومًا، وما أعجبك 👍 يبقى.",
    memEmpty: "الذاكرة فارغة بعد.", memFacts: "معلومات عنك", memQA: "أسئلة وأجوبة محفوظة",
    gAcc: "الحساب والمزامنة (Supabase)", accNote: "سجّل الدخول لمزامنة الملاحظات والتذكيرات والشخصيات والذاكرة بين أجهزتك. يعمل التطبيق بدون حساب وبدون إنترنت.",
    sbUrl: "رابط المشروع", sbKey: "المفتاح العام (anon)", email: "البريد الإلكتروني", password: "كلمة المرور",
    signIn: "دخول", signUp: "حساب جديد", syncNow: "مزامنة الآن", signOut: "خروج",
    gNotif: "الإشعارات", allowNotif: "السماح بالإشعارات", testNotif: "إشعار تجريبي",
    offlineNote: "بدون إنترنت: الملاحظات والتذكيرات والحساب والذاكرة والأوامر الصوتية تعمل. الذكاء الاصطناعي والبحث يحتاجان إنترنت.",
    hi: n => `أهلًا، أنا ${n}. جرّب: «سجل ملاحظة شراء خبز» أو «ذكرني بعد 10 دقائق بالاتصال» أو اسألني أي شيء.`,
    listening: "أسمعك…", thinking: "أفكّر…", speaking: "أتكلم…", offline: "بدون إنترنت",
    noteSaved: t => `سجّلت: ${t}`, noteDone: n => `تم، الملاحظة ${n} منفّذة ✅`, noteGone: n => `حذفت الملاحظة ${n}`, noNote: "لا توجد ملاحظة بهذا الرقم.",
    notesEmpty: "لا توجد ملاحظات. اكتب واحدة أو اضغط الميكروفون.", remsEmpty: "لا توجد تذكيرات.",
    notesCount: n => n ? `لديك ${n} ملاحظة.` : "لا توجد ملاحظات بعد.",
    remSet: (t, w) => `تمام، سأذكّرك ${w}: ${t}`, remFire: t => `تذكير: ${t}`, pastTime: "هذا الوقت مضى. حدّد وقتًا قادمًا.",
    askWhen: "متى أذكّرك؟ مثلًا: «بعد 10 دقائق» أو «غدًا الساعة 9 صباحًا».", remDefault: "تذكير",
    timeNow: s => `الساعة الآن ${s}`, dateNow: s => `اليوم ${s}`,
    taught: "تعلّمت ذلك ✅", fact: (k, v) => `حاضر، سأتذكّر: ${v}`, yourName: n => `اسمك ${n}.`, noName: "لا أعرف اسمك بعد. قل لي: «اسمي …».",
    wrongFixed: "شكرًا، صحّحتها وسأتذكّر الصحيح.", wrongDropped: "حسنًا، نسيت تلك الإجابة.",
    offlineNoAnswer: "لا أملك إجابة محفوظة لهذا وأنت بدون إنترنت. يمكنني بدونه: الملاحظات والتذكيرات والحساب والوقت، وما علّمتني إياه.",
    noAI: "لم أضف أي مفتاح ذكاء اصطناعي، فبحثت لك في ويكيبيديا. أضف مفتاحًا من الإعدادات للحصول على إجابات أفضل.",
    nothing: "لم أجد إجابة. جرّب صياغة أخرى.",
    badKey: p => `مفتاح ${p} غير صالح أو منتهٍ.`, rate: p => `${p} مشغول الآن، جرّبت غيره.`, fail: p => `تعذّر الاتصال بـ ${p}.`,
    noMic: "التعرّف على الصوت غير متاح هنا.", micDenied: "اسمح بالميكروفون من إعدادات الهاتف.", heardNothing: "لم أسمع شيئًا.",
    switched: n => `الشخصية الآن: ${n}`,
    srcMemory: "من ذاكرتي", srcWiki: "ويكيبيديا",
    thanks: "شكرًا، سأتذكّر هذه الإجابة 👍", dropped: "حسنًا، لن أكرّر هذه الإجابة.",
    forgot: "تم النسيان", copy: "تم",
    signedIn: e => `مسجّل: ${e}`, signedOut: "غير مسجّل. التطبيق يعمل محليًا.", syncOk: t => `آخر مزامنة: ${t}`, syncFail: "فشلت المزامنة. سأحاول لاحقًا.",
    needSb: "أدخل رابط المشروع والمفتاح العام أولًا.", needLogin: "أدخل البريد وكلمة المرور.", authFail: m => `تعذّر الدخول: ${m}`,
    confirmMail: "أرسلنا رسالة تأكيد إلى بريدك. أكّدها ثم سجّل الدخول.", needNet: "يحتاج اتصالًا بالإنترنت.",
    notifOk: "الإشعارات مفعّلة", notifNo: "الإشعارات غير مسموحة. فعّلها من إعدادات الهاتف.", testBody: "الإشعارات تعمل 👌",
    exactHint: "فعّل «المنبهات والتذكيرات» لهذا التطبيق ليصل التذكير في وقته بالضبط.",
    name: "الاسم", skin: "لون البشرة", hairc: "لون الشعر أو الحجاب", hs: "الشعر", outfit: "لون الملابس", ot: "الملابس", accent: "لون التطبيق",
    voice: "حدة الصوت", tone: "الأسلوب", glasses: "نظارة", add: "جديدة", del: "حذف الشخصية", newname: "شخصية جديدة",
    hs_long: "طويل", hs_short: "قصير", hs_bun: "كعكة", hs_hijab: "حجاب", hs_none: "بدون",
    ot_dress: "فستان", ot_pants: "بنطلون",
    tone_friendly: "ودود", tone_concise: "مختصر", tone_formal: "رسمي", tone_playful: "مرح",
    inMin: m => m < 1 ? "بعد لحظات" : m < 60 ? `بعد ${Math.round(m)} دقيقة` : m < 1440 ? `بعد ${Math.round(m / 6) / 10} ساعة` : null,
    atWhen: s => `في ${s}`, ttsFix: s => s
  },
  en: {
    chat: "Chat", notes: "Notes", rem: "Reminders", chars: "Characters", set: "Settings",
    ph: "Type a message…", notePh: "Type a note or tap the mic", remPh: "What should I remind you of?", remAdd: "Add",
    lang: "Language", speakMode: "Speak replies", speakAuto: "When I use voice", speakAlways: "Always", speakOff: "Off",
    gAI: "AI assistants", aiNote: "Add at least one key. The assistant tries Claude, then Gemini, then ChatGPT, and moves on if one fails. Keys stay on this phone and are never synced.",
    keyClaude: "Claude key and model", keyGemini: "Gemini key and model", keyOpenai: "ChatGPT key and model",
    gLearn: "Learning and memory", autoLearn: "Learn from answers automatically", memFirst: "Check my memory before asking AI",
    learnNote: "Teach it: “learn: question = answer”. Tell it about you: “my name is Sam”. Correct it: “wrong, correct: …”. Automatic answers are forgotten after 30 days; 👍 answers stay.",
    memEmpty: "Memory is empty so far.", memFacts: "About you", memQA: "Saved questions and answers",
    gAcc: "Account and sync (Supabase)", accNote: "Sign in to sync notes, reminders, characters and memory across your devices. The app works without an account and offline.",
    sbUrl: "Project URL", sbKey: "Public (anon) key", email: "Email", password: "Password",
    signIn: "Sign in", signUp: "Create account", syncNow: "Sync now", signOut: "Sign out",
    gNotif: "Notifications", allowNotif: "Allow notifications", testNotif: "Test notification",
    offlineNote: "Offline, notes, reminders, calculator, memory and voice commands work. AI and search need internet.",
    hi: n => `Hi, I'm ${n}. Try “note buy bread”, “remind me in 10 minutes to call”, or ask me anything.`,
    listening: "Listening…", thinking: "Thinking…", speaking: "Speaking…", offline: "Offline",
    noteSaved: t => `Saved: ${t}`, noteDone: n => `Done, note ${n} is complete ✅`, noteGone: n => `Deleted note ${n}`, noNote: "No note with that number.",
    notesEmpty: "No notes yet. Type one or tap the mic.", remsEmpty: "No reminders.",
    notesCount: n => n ? `You have ${n} notes.` : "No notes yet.",
    remSet: (t, w) => `Okay, I'll remind you ${w}: ${t}`, remFire: t => `Reminder: ${t}`, pastTime: "That time has passed. Pick a future time.",
    askWhen: "When should I remind you? For example “in 10 minutes” or “tomorrow at 9 am”.", remDefault: "Reminder",
    timeNow: s => `It's ${s}`, dateNow: s => `Today is ${s}`,
    taught: "Learned ✅", fact: (k, v) => `Got it, I'll remember: ${v}`, yourName: n => `Your name is ${n}.`, noName: "I don't know your name yet. Say “my name is …”.",
    wrongFixed: "Thanks, I fixed it and will remember the right one.", wrongDropped: "Okay, I forgot that answer.",
    offlineNoAnswer: "I have no saved answer for that and you're offline. Offline I can do notes, reminders, math, time, and what you've taught me.",
    noAI: "No AI key is set, so I searched Wikipedia. Add a key in Settings for better answers.",
    nothing: "I couldn't find an answer. Try rephrasing.",
    badKey: p => `${p} key is invalid or expired.`, rate: p => `${p} is busy, trying another.`, fail: p => `Couldn't reach ${p}.`,
    noMic: "Speech recognition isn't available here.", micDenied: "Allow the microphone in phone settings.", heardNothing: "I didn't hear anything.",
    switched: n => `Character: ${n}`,
    srcMemory: "From memory", srcWiki: "Wikipedia",
    thanks: "Thanks, I'll remember this answer 👍", dropped: "Okay, I won't repeat that answer.",
    forgot: "Forgotten", copy: "Done",
    signedIn: e => `Signed in: ${e}`, signedOut: "Not signed in. The app works locally.", syncOk: t => `Last sync: ${t}`, syncFail: "Sync failed. I'll retry later.",
    needSb: "Enter the project URL and public key first.", needLogin: "Enter email and password.", authFail: m => `Sign-in failed: ${m}`,
    confirmMail: "We sent a confirmation email. Confirm it, then sign in.", needNet: "Needs an internet connection.",
    notifOk: "Notifications enabled", notifNo: "Notifications are blocked. Enable them in phone settings.", testBody: "Notifications work 👌",
    exactHint: "Turn on “Alarms & reminders” for this app so reminders arrive exactly on time.",
    name: "Name", skin: "Skin", hairc: "Hair or hijab color", hs: "Hair", outfit: "Outfit color", ot: "Outfit", accent: "App color",
    voice: "Voice pitch", tone: "Style", glasses: "Glasses", add: "New", del: "Delete character", newname: "New character",
    hs_long: "Long", hs_short: "Short", hs_bun: "Bun", hs_hijab: "Hijab", hs_none: "None",
    ot_dress: "Dress", ot_pants: "Pants",
    tone_friendly: "Friendly", tone_concise: "Concise", tone_formal: "Formal", tone_playful: "Playful",
    inMin: m => m < 1 ? "in a moment" : m < 60 ? `in ${Math.round(m)} min` : m < 1440 ? `in ${Math.round(m / 6) / 10} h` : null,
    atWhen: s => `on ${s}`, ttsFix: s => s
  },
  fr: {
    chat: "Discussion", notes: "Notes", rem: "Rappels", chars: "Personnages", set: "Réglages", ph: "Écrivez un message…",
    hi: n => `Bonjour, je suis ${n}. Essayez « note acheter du pain » ou « rappelle-moi dans 10 minutes ».`,
    listening: "J'écoute…", thinking: "Je réfléchis…", offline: "Hors ligne", lang: "Langue", notesEmpty: "Aucune note.", remsEmpty: "Aucun rappel."
  },
  es: {
    chat: "Chat", notes: "Notas", rem: "Recordatorios", chars: "Personajes", set: "Ajustes", ph: "Escribe un mensaje…",
    hi: n => `Hola, soy ${n}. Prueba «nota comprar pan» o «recuérdame en 10 minutos».`,
    listening: "Escuchando…", thinking: "Pensando…", offline: "Sin conexión", lang: "Idioma", notesEmpty: "Sin notas.", remsEmpty: "Sin recordatorios."
  }
};
const T = () => Object.assign({}, TX.en, TX[S.lang] || {});

/* ================= state ================= */
const DEFAULT_PERSONAS = () => [
  { id: "p-nour", name: "نور", skin: "#F0C9A0", hair: "#3A2619", hs: "long", outfit: "#1479C9", ot: "dress", accent: "#1479C9", pitch: 1.2, tone: "friendly", glasses: false },
  { id: "p-salem", name: "سالم", skin: "#D9A273", hair: "#1F1A17", hs: "short", outfit: "#2E7D5B", ot: "pants", accent: "#0E8F5B", pitch: 0.85, tone: "concise", glasses: true },
  { id: "p-yasmin", name: "ياسمين", skin: "#E7B98F", hair: "#6B4AA8", hs: "hijab", outfit: "#D8456F", ot: "dress", accent: "#B8325F", pitch: 1.1, tone: "playful", glasses: false }
].map(p => Object.assign(p, { upd: 1 }));

let S = Object.assign({
  lang: "ar", speak: "auto", persona: "p-nour", learn: true, memFirst: true,
  keys: { claude: "", gemini: "", openai: "" },
  models: { claude: "claude-haiku-5-5", gemini: "gemini-2.5-flash", openai: "gpt-4o-mini" },
  sbUrl: "", sbKey: "", sbEmail: ""
}, lsGet("asst.settings", {}));
S.keys = Object.assign({ claude: "", gemini: "", openai: "" }, S.keys);
S.models = Object.assign({ claude: "claude-haiku-5-5", gemini: "gemini-2.5-flash", openai: "gpt-4o-mini" }, S.models);

let DB = Object.assign({ notes: [], rems: [], personas: null, kb: [], chat: [], meta: { lastSync: 0 } }, lsGet("asst.db", {}));
if (!DB.personas || !DB.personas.length) DB.personas = DEFAULT_PERSONAS();
const saveSettings = () => lsSet("asst.settings", S);
let saveTimer = null;
function saveDB() { lsSet("asst.db", DB); }
function changed() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { saveDB(); syncSoon(); }, 150); }
const live = a => a.filter(x => !x.del);
const touch = o => { o.upd = now(); return o; };
const persona = () => DB.personas.find(p => p.id === S.persona && !p.del) || live(DB.personas)[0];

/* ================= text normalisation & fuzzy memory ================= */
const AR_DIG = "٠١٢٣٤٥٦٧٨٩";
const digits = s => s.replace(/[٠-٩]/g, d => AR_DIG.indexOf(d));
function nrm(s) {
  return digits(String(s).toLowerCase())
    .replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}
const STOP = new Set("ما ماذا من هو هي في على الى عن هل كيف لماذا متى اين كم لي لك انا انت the a an is are of to what who how why when where do does me my you your il le la les un une de du des est que qui el los las es que".split(" "));
function toks(s) { return new Set(nrm(s).split(" ").filter(w => w.length > 1 && !STOP.has(w))); }
function sim(a, b) {
  if (!a.size || !b.size) return 0;
  let i = 0; for (const x of a) if (b.has(x)) i++;
  const jac = i / (a.size + b.size - i);
  const contain = (i === Math.min(a.size, b.size) && Math.min(a.size, b.size) >= 2) ? 0.8 : 0;
  return Math.max(jac, contain);
}
function kbFind(q, loose) {
  const qt = toks(q), qn = nrm(q);
  if (!qt.size) return null;
  let best = null, bs = 0;
  for (const e of live(DB.kb)) {
    if (e.type !== "qa") continue;
    if (e.src === "auto" && now() - e.ts > 30 * 864e5) continue;
    const exact = nrm(e.q) === qn;
    const s = exact ? 1 : (qt.size < 2 ? 0 : sim(qt, toks(e.q)));
    const need = loose ? 0.4 : (e.src === "auto" ? 0.75 : 0.6);
    if (s >= need && s > bs) { bs = s; best = e; }
  }
  return best;
}
function kbPut(q, a, src) {
  const qn = nrm(q);
  let e = live(DB.kb).find(x => x.type === "qa" && nrm(x.q) === qn);
  if (e) { if (e.src === "taught" && src === "auto") return e; Object.assign(e, { a, src, ts: now() }); }
  else { e = { id: uid(), type: "qa", q, a, src, ts: now(), uses: 0, del: false }; DB.kb.push(e); }
  touch(e); changed(); return e;
}
function factPut(key, v) {
  let e = live(DB.kb).find(x => x.type === "fact" && x.k === key && key !== "note");
  if (e) e.v = v; else { e = { id: uid(), type: "fact", k: key, v, ts: now(), del: false }; DB.kb.push(e); }
  touch(e); changed();
}
const factGet = k => (live(DB.kb).find(x => x.type === "fact" && x.k === k) || {}).v;

/* ================= date & time parsing ================= */
const UNIT = u => {
  u = u.toLowerCase();
  if (/^(ساع|hour|hr|heure|hora|stunde|saat|h$)/.test(u)) return 60;
  if (/^(ثاني|sec|seg)/.test(u)) return 1 / 60;
  if (/^(يوم|ايام|أيام|day|jour|d[ií]a)/.test(u)) return 1440;
  return 1;
};
function parseWhen(raw) {
  let t = digits(raw), used = [], d = null;
  const base = new Date();
  let m;
  if ((m = t.match(/(?:بعد|in|dans|en|dentro de)\s+(\d+(?:[.,]\d+)?)\s*(دقيق[ةه]|دقائق|ساع[ةه]|ساعات|ثاني[ةه]|ثواني|يوم|ايام|أيام|minutes?|mins?|hours?|hrs?|seconds?|secs?|days?|min|h)(?![a-zA-Z])/i))) {
    d = new Date(base.getTime() + parseFloat(m[1].replace(",", ".")) * UNIT(m[2]) * 60000); used.push(m[0]);
  } else if ((m = t.match(/بعد\s+(?:نص|نصف)\s+ساع[ةه]/))) { d = new Date(base.getTime() + 30 * 60000); used.push(m[0]); }
  else if ((m = t.match(/بعد\s+(ساعتين|دقيقتين|يومين|ساع[ةه]|دقيق[ةه]|يوم)(?![ء-ي])/))) {
    const w = m[1]; const n = /تين|ين$/.test(w) && w !== "يوم" ? 2 : 1; d = new Date(base.getTime() + n * UNIT(w.replace("ساعتين", "ساعة").replace("دقيقتين", "دقيقة").replace("يومين", "يوم")) * 60000); used.push(m[0]);
  } else {
    let dayOff = 0;
    if ((m = t.match(/بعد\s+(?:بكر[ةه]|غد)/))) { dayOff = 2; used.push(m[0]); }
    else if ((m = t.match(/(?:غدا|غداً|بكر[ةه]|tomorrow|demain|mañana)/i))) { dayOff = 1; used.push(m[0]); }
    const tm = t.match(/(?:الساع[ةه]|at|à|a las|um)\s+(\d{1,2})(?::(\d{2}))?\s*(صباحا|صباحًا|مساء|مساءً|مساءا|ص(?![ء-ي])|م(?![ء-ي])|am|pm|a\.m\.|p\.m\.)?/i);
    if (tm) {
      used.push(tm[0]);
      let h = +tm[1], mi = tm[2] ? +tm[2] : 0; const mer = (tm[3] || "").toLowerCase();
      const pm = /^(مساء|م$|pm|p\.m)/.test(mer), am = /^(صباح|ص$|am|a\.m)/.test(mer);
      d = new Date(base); d.setSeconds(0, 0); d.setDate(d.getDate() + dayOff);
      if (pm && h < 12) h += 12; if (am && h === 12) h = 0;
      d.setHours(h, mi);
      if (!pm && !am && h >= 1 && h <= 11) {
        if (d <= base) { const d2 = new Date(d); d2.setHours(h + 12); d = d2 > base ? d2 : new Date(d.getTime() + 864e5); }
      } else if (d <= base && dayOff === 0) d = new Date(d.getTime() + 864e5);
    } else if (dayOff) { d = new Date(base); d.setDate(d.getDate() + dayOff); d.setHours(9, 0, 0, 0); }
  }
  return { date: d, used };
}
const LOC = () => (S.lang === "ar" ? "ar-EG-u-nu-latn" : LANGS[S.lang].v);
function fmtWhen(d) { return d.toLocaleString(LOC(), { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); }
function whenPhrase(d) {
  const mins = (d - now()) / 60000, t = T(), r = t.inMin(mins);
  return r || t.atWhen(fmtWhen(d));
}

/* ================= UI plumbing ================= */
let toastT;
function toast(m) { const e = $("#toast"); e.textContent = m; e.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("on"), 2800); }
function applyLang() {
  const t = T();
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === "ar" ? "rtl" : "ltr";
  $$("[data-t]").forEach(e => { const v = t[e.dataset.t]; if (typeof v === "string") e.textContent = v; });
  $$("[data-tp]").forEach(e => { const v = t[e.dataset.tp]; if (typeof v === "string") e.placeholder = v; });
  $("#sLang").innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === S.lang ? "selected" : ""}>${v.n}</option>`).join("");
  $("#sSpeak").innerHTML = [["auto", t.speakAuto], ["always", t.speakAlways], ["off", t.speakOff]].map(([k, v]) => `<option value="${k}" ${k === S.speak ? "selected" : ""}>${v}</option>`).join("");
  $("#netTxt").textContent = t.offline;
}
function showView(v) {
  $$(".view").forEach(e => e.classList.toggle("on", e.id === "v-" + v));
  $$("#nav button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
  if (v === "notes") renderNotes(); if (v === "rem") renderRems(); if (v === "chars") renderChars(); if (v === "set") renderSettings();
  if (v === "chat") scrollMsgs();
}
function fixAccent(hex) {
  let [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const L = () => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  let n = 0; while (L() > 0.5 && n++ < 20) { r *= .92; g *= .92; b *= .92; }
  return "#" + [r, g, b].map(x => Math.round(x).toString(16).padStart(2, "0")).join("");
}
function mixHex(hex, to, p) {
  const a = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), b = [1, 3, 5].map(i => parseInt(to.slice(i, i + 2), 16));
  return "#" + a.map((x, i) => Math.round(x + (b[i] - x) * p).toString(16).padStart(2, "0")).join("");
}

/* ================= avatar ================= */
function avatarSVG(P, small) {
  const sk = P.skin, skD = mixHex(sk, "#000000", .12), hr = P.hair, hrD = mixHex(hr, "#000000", .25), of = P.outfit, ofD = mixHex(of, "#000000", .18);
  const pants = P.ot === "pants", hijab = P.hs === "hijab";
  const legs = pants
    ? `<rect x="78" y="212" width="19" height="86" rx="8" fill="#33415C"/><rect x="103" y="212" width="19" height="86" rx="8" fill="#33415C"/>`
    : `<rect x="82" y="236" width="14" height="62" rx="6" fill="${sk}"/><rect x="104" y="236" width="14" height="62" rx="6" fill="${sk}"/>`;
  const shoes = `<ellipse cx="87" cy="302" rx="14" ry="6.500" fill="#222B3A"/><ellipse cx="113" cy="302" rx="14" ry="6.500" fill="#222B3A"/>`;
  const body = pants
    ? `<path d="M70 130 Q70 118 84 116 L116 116 Q130 118 130 130 L132 214 L68 214Z" fill="${of}"/><rect x="68" y="204" width="64" height="10" rx="4" fill="${ofD}"/>`
    : `<path d="M72 128 Q72 116 86 114 L114 114 Q128 116 128 128 L152 246 Q100 256 48 246Z" fill="${of}"/><path d="M62 190 Q100 200 138 190" stroke="${ofD}" stroke-width="3" fill="none" opacity=".5"/>`;
  const sleeveL = `<path d="M70 124 Q54 128 52 160 L52 194" stroke="${of}" stroke-width="17" stroke-linecap="round" fill="none"/><circle cx="52" cy="200" r="8.500" fill="${sk}"/>`;
  const sleeveR = `<path d="M130 124 Q146 128 148 160 L148 194" stroke="${of}" stroke-width="17" stroke-linecap="round" fill="none"/><circle cx="148" cy="200" r="8.500" fill="${sk}"/>`;
  const neck = `<rect x="91" y="98" width="18" height="24" rx="6" fill="${skD}"/>`;
  let back = "", front = "", bun = "";
  if (P.hs === "long") back = `<path d="M62 76 Q60 26 100 26 Q140 26 138 76 L146 158 Q100 170 54 158Z" fill="${hr}"/>`;
  if (P.hs === "bun") bun = `<circle cx="100" cy="22" r="14" fill="${hr}"/>`;
  if (hijab) back = `<path d="M100 22 Q146 22 150 82 Q152 128 164 156 Q100 176 36 156 Q48 128 50 82 Q54 22 100 22Z" fill="${hr}"/><path d="M62 150 Q100 166 138 150" stroke="${hrD}" stroke-width="3" fill="none" opacity=".6"/>`;
  const face = `<ellipse cx="100" cy="80" rx="${hijab ? 29 : 34}" ry="${hijab ? 35 : 39}" fill="${sk}"/>`;
  if (P.hs === "long") front = `<path d="M65 74 Q66 36 100 36 Q134 36 135 74 Q118 52 100 54 Q82 52 65 74Z" fill="${hr}"/>`;
  if (P.hs === "short") front = `<path d="M65 72 Q64 34 100 34 Q136 34 135 72 Q122 52 98 52 Q76 54 65 72Z" fill="${hr}"/>`;
  if (P.hs === "bun") front = `<path d="M65 72 Q64 36 100 36 Q136 36 135 72 Q120 54 100 54 Q80 54 65 72Z" fill="${hr}"/>`;
  if (hijab) front = `<path d="M70 66 Q100 36 130 66 Q116 52 100 52 Q84 52 70 66Z" fill="${hr}"/>`;
  const gl = P.glasses ? `<g fill="none" stroke="#1B2433" stroke-width="2.600"><circle cx="86" cy="80" r="10"/><circle cx="114" cy="80" r="10"/><path d="M96 80h8"/></g>` : "";
  const feat = `
    <g class="eyes"><circle cx="86" cy="80" r="3.800" fill="#1B2433"/><circle cx="114" cy="80" r="3.800" fill="#1B2433"/><circle cx="87.200" cy="78.700" r="1.200" fill="#fff"/><circle cx="115.200" cy="78.700" r="1.200" fill="#fff"/></g>
    <path d="M78 70 Q86 65 94 69M106 69 Q114 65 122 70" stroke="${hrD}" stroke-width="2.400" fill="none" stroke-linecap="round"/>
    <path d="M100 84 Q97 92 101 93" stroke="${skD}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="78" cy="94" r="6" fill="#E8607A" opacity=".22"/><circle cx="122" cy="94" r="6" fill="#E8607A" opacity=".22"/>
    <path class="m-idle" d="M90 102 Q100 111 110 102" stroke="#8A2B3C" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse class="m-talk" cx="100" cy="104" rx="8" ry="6" fill="#8A2B3C"/>`;
  return `<svg viewBox="0 0 200 316" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(P.name)}">
    ${small ? "" : `<ellipse cx="100" cy="308" rx="52" ry="5" fill="#14213D" opacity=".12"/>`}
    ${back}${legs}${shoes}${body}${sleeveL}${sleeveR}${neck}${bun}${face}${front}${feat}${gl}</svg>`;
}
function smallFace(P) { return avatarSVG(P, true).replace('viewBox="0 0 200 316"', 'viewBox="46 14 108 120" preserveAspectRatio="xMidYMid slice"'); }

function renderStage() {
  const P = persona(); if (!P) return;
  const ac = fixAccent(P.accent);
  document.documentElement.style.setProperty("--ac", ac);
  document.querySelector('meta[name=theme-color]').content = "#EDF0F5";
  $("#figure").innerHTML = avatarSVG(P);
  $("#pname").textContent = P.name;
}
function setState(s) {
  const f = $("#figure"), t = T();
  f.classList.toggle("speaking", s === "speaking"); f.classList.toggle("listening", s === "listening");
  $("#pstate").textContent = s === "listening" ? t.listening : s === "thinking" ? t.thinking : s === "speaking" ? t.speaking : "";
  $("#mic").classList.toggle("rec", s === "listening");
}
function cyclePersona(dir) {
  const arr = live(DB.personas); if (arr.length < 2) return;
  let i = arr.findIndex(p => p.id === S.persona); i = (i + dir + arr.length) % arr.length;
  S.persona = arr[i].id; saveSettings(); renderStage(); toast(T().switched(arr[i].name));
}

/* ================= voice ================= */
let speakSeq = 0;
const clean = s => String(s).replace(/\*\*(.*?)\*\*/g, "$1").replace(/__(.*?)__/g, "$1").replace(/^#+\s*/gm, "").replace(/`+/g, "").replace(/^\s*[-*]\s+/gm, "• ").trim();
async function stopSpeaking() {
  speakSeq++;
  try { const T_ = P_("TextToSpeech"); if (NATIVE && T_) await T_.stop(); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { }
  setState("");
}
async function speak(text, force) {
  if (S.speak === "off" && !force) return;
  const my = ++speakSeq, P = persona(), L = LANGS[S.lang];
  const txt = clean(text).replace(/https?:\/\/\S+/g, "").slice(0, 700);
  if (!txt) return;
  setState("speaking");
  try {
    const T_ = P_("TextToSpeech");
    if (NATIVE && T_) { await T_.speak({ text: txt, lang: L.s, rate: 1, pitch: P.pitch, volume: 1 }); }
    else if (window.speechSynthesis) {
      await new Promise(res => {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt); u.lang = L.s; u.pitch = P.pitch;
        const v = speechSynthesis.getVoices().find(x => x.lang.replace("_", "-").startsWith(S.lang));
        if (v) u.voice = v; u.onend = u.onerror = res; speechSynthesis.speak(u);
      });
    }
  } catch (e) { }
  if (my === speakSeq) setState("");
}
let listening = false, webRec = null;
async function listenOnce() {
  const L = LANGS[S.lang];
  const R = P_("SpeechRecognition");
  if (NATIVE && R) {
    try {
      const av = await R.available(); if (!av.available) { toast(T().noMic); return ""; }
      let perm = await R.checkPermissions(); if (perm.speechRecognition !== "granted") perm = await R.requestPermissions();
      if (perm.speechRecognition !== "granted") { toast(T().micDenied); return ""; }
      const r = await R.start({ language: L.v, maxResults: 1, partialResults: false, popup: false });
      return (r && r.matches && r.matches[0]) || "";
    } catch (e) { return ""; }
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast(T().noMic); return ""; }
  return new Promise(res => {
    webRec = new SR(); webRec.lang = L.v; webRec.interimResults = false;
    let out = ""; webRec.onresult = e => { out = e.results[0][0].transcript; };
    webRec.onend = webRec.onerror = () => res(out); webRec.start();
  });
}
async function micTap(onText) {
  if (listening) { try { const R = P_("SpeechRecognition"); if (NATIVE && R) await R.stop(); else if (webRec) webRec.stop(); } catch (e) { } return; }
  await stopSpeaking(); listening = true; setState("listening");
  const txt = (await listenOnce()).trim();
  listening = false; setState("");
  if (txt) onText(txt); else toast(T().heardNothing);
}

/* ================= chat ================= */
const SRC_NAME = { claude: "Claude", gemini: "Gemini", openai: "ChatGPT" };
function srcLabel(src) { const t = T(); return SRC_NAME[src] || (src === "wiki" ? t.srcWiki : src === "memory" ? t.srcMemory : ""); }
function scrollMsgs() { const m = $("#msgs"); m.scrollTop = m.scrollHeight; }
function bubbleHTML(m, i) {
  const b = `<div class="b ${m.role}" dir="auto">${esc(m.text)}</div>`;
  if (m.role !== "a") return b;
  const lab = srcLabel(m.src);
  const fb = m.q && lab ? `<button data-fb="up" data-i="${i}" class="${m.fb === "up" ? "on" : ""}" aria-label="good">${ic("up")}</button><button class="dn ${m.fb === "dn" ? "on" : ""}" data-fb="dn" data-i="${i}" aria-label="bad">${ic("up")}</button>` : "";
  return b + `<div class="meta">${lab ? `<span>${esc(lab)}</span>` : ""}${fb}<button data-sp="${i}" aria-label="speak">${ic("spk")}</button></div>`;
}
function renderChat() {
  $("#msgs").innerHTML = DB.chat.map(bubbleHTML).join(""); scrollMsgs();
}
function pushMsg(role, text, extra) {
  const m = Object.assign({ role, text, ts: now() }, extra || {});
  DB.chat.push(m); if (DB.chat.length > 60) DB.chat.splice(0, DB.chat.length - 60);
  saveDB();
  const box = $("#msgs"); box.insertAdjacentHTML("beforeend", bubbleHTML(m, DB.chat.length - 1));
  // indexes shift once trimmed, so re-render on trim
  if (DB.chat.length === 60) renderChat(); else scrollMsgs();
  return m;
}
$("#msgs").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.sp != null) { const m = DB.chat[+b.dataset.sp]; if (m) speak(m.text, true); return; }
  if (b.dataset.fb) feedback(+b.dataset.i, b.dataset.fb);
});
function feedback(i, kind) {
  const m = DB.chat[i]; if (!m || !m.q) return;
  m.fb = kind; saveDB(); renderChat();
  if (kind === "up") { kbPut(m.q, m.text, "liked"); toast(T().thanks); }
  else {
    const e = live(DB.kb).find(x => x.type === "qa" && nrm(x.q) === nrm(m.q));
    if (e) { e.del = true; touch(e); changed(); }
    toast(T().dropped);
  }
}

/* ---------- AI providers ---------- */
function sysPrompt() {
  const P = persona(), t = TX.en;
  const tones = { friendly: "warm and friendly", concise: "brief and to the point", formal: "polite and formal", playful: "cheerful and a little playful" };
  const facts = live(DB.kb).filter(e => e.type === "fact").map(e => `- ${e.k === "name" ? "The user's name is " : ""}${e.v}`).join("\n");
  const d = new Date();
  return `You are ${P.name}, a personal voice assistant inside a phone app. Style: ${tones[P.tone] || tones.friendly}.
Reply in ${LANGS[S.lang].en} unless the user writes in another language, then match theirs.
Replies are read aloud, so keep them short (usually 1 to 4 sentences), plain text, no markdown, no emojis, no lists unless asked.
The app itself handles notes, reminders, math and the clock when the user phrases them as commands, so never claim you saved or scheduled anything yourself. If the user asks for that, tell them to say, for example, "note ..." or "remind me in 10 minutes to ...".
You have no live web access, so say so for news, prices or anything after your knowledge cutoff.
Current local date and time: ${d.toString()}.
${facts ? "Known about the user:\n" + facts : ""}`;
}
function turns(q) {
  const h = DB.chat.slice(-9, -1).filter(m => m.text).map(m => ({ role: m.role === "u" ? "user" : "assistant", text: m.text }));
  const out = [];
  for (const x of h) { if (out.length && out[out.length - 1].role === x.role) out[out.length - 1].text += "\n" + x.text; else out.push({ ...x }); }
  while (out.length && out[0].role !== "user") out.shift();
  if (out.length && out[out.length - 1].role === "user") out[out.length - 1].text += "\n" + q; else out.push({ role: "user", text: q });
  return out;
}
class HttpErr extends Error { constructor(s, m) { super(m); this.status = s; } }
async function post(url, headers, body) {
  const r = await withTimeout(fetch(url, { method: "POST", headers: Object.assign({ "content-type": "application/json" }, headers), body: JSON.stringify(body) }), 28000);
  if (!r.ok) throw new HttpErr(r.status, (await r.text()).slice(0, 200));
  return r.json();
}
const PROVIDERS = {
  async claude(q) {
    const j = await post("https://api.anthropic.com/v1/messages", { "x-api-key": S.keys.claude, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
      { model: S.models.claude, max_tokens: 500, system: sysPrompt(), messages: turns(q).map(x => ({ role: x.role, content: x.text })) });
    return (j.content || []).map(c => c.text || "").join("").trim();
  },
  async gemini(q) {
    const j = await post(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(S.models.gemini)}:generateContent?key=${encodeURIComponent(S.keys.gemini)}`, {},
      { systemInstruction: { parts: [{ text: sysPrompt() }] }, contents: turns(q).map(x => ({ role: x.role === "user" ? "user" : "model", parts: [{ text: x.text }] })), generationConfig: { maxOutputTokens: 500 } });
    return ((j.candidates || [])[0]?.content?.parts || []).map(p => p.text || "").join("").trim();
  },
  async openai(q) {
    const j = await post("https://api.openai.com/v1/chat/completions", { authorization: "Bearer " + S.keys.openai },
      { model: S.models.openai, max_tokens: 500, messages: [{ role: "system", content: sysPrompt() }, ...turns(q).map(x => ({ role: x.role, content: x.text }))] });
    return (j.choices?.[0]?.message?.content || "").trim();
  }
};
async function askAI(q, only) {
  const order = (only ? [only] : ["claude", "gemini", "openai"]).filter(p => S.keys[p]);
  const t = T();
  for (const p of order) {
    try { const a = await PROVIDERS[p](q); if (a) return { a, src: p }; }
    catch (e) {
      if (e.status === 401 || e.status === 403 || (e.status === 400 && p === "gemini")) toast(t.badKey(SRC_NAME[p]));
      else if (e.status === 429 || e.status === 529 || e.status === 503) toast(t.rate(SRC_NAME[p]));
      else toast(t.fail(SRC_NAME[p]));
    }
  }
  return null;
}
async function askWiki(q) {
  const l = ["ar", "en", "fr", "es", "de", "tr"].includes(S.lang) ? S.lang : "en";
  try {
    const u = `https://${l}.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=1&prop=extracts&exintro=1&explaintext=1&exsentences=3`;
    const r = await withTimeout(fetch(u), 12000); const j = await r.json();
    const pg = j.query && Object.values(j.query.pages)[0];
    if (pg && pg.extract) return pg.title + "\n" + pg.extract;
  } catch (e) { }
  return null;
}

/* ---------- local commands ---------- */
function calc(expr) {
  let e = digits(expr).replace(/×|x(?=\s*\d)|\*/gi, "*").replace(/÷/g, "/").replace(/\^/g, "**").replace(/،/g, "").replace(/(\d),(?=\d{3}\b)/g, "$1").replace(/٫/g, ".");
  e = e.replace(/(\d+(?:\.\d+)?)\s*%\s*(?:من|of)\s*(\d+(?:\.\d+)?)/gi, "($1/100*$2)").replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");
  if (!/^[\d+\-*/().\s*]+$/.test(e) || !/\d/.test(e) || !/[+\-*/]/.test(e.replace(/^\s*-/, ""))) return null;
  try { const v = Function('"use strict";return (' + e + ")")(); return Number.isFinite(v) ? +v.toFixed(8) : null; } catch (x) { return null; }
}
const RE = {
  note: [/^(?:سجّ?ل|دوّ?ن)\s*(?:لي)?\s*(?:ملاحظ[ةه])?\s*[:：]?\s*([\s\S]+)$/, /^(?:احفظ|اكتب|[أا]ضف|ضيف)\s*(?:لي)?\s*ملاحظ[ةه]\s*[:：]?\s*([\s\S]+)$/, /^(?:add note|save note|new note|note|write down|jot down|nota|anota|ajoute une note|enregistre)\s*[:：]?\s*([\s\S]+)$/i],
  done: /^(?:تم(?:ت)?|خلص(?:ت)?|نفّ?ذت|[أا]نجزت|done|finished|completed?|terminé|hecho)\s*(?:ال)?(?:ملاحظ[ةه]|note|nota)?\s*(?:رقم|number|no\.?|n°|#)?\s*(\d+)\s*$/i,
  del: /^(?:احذف|امسح|delete|remove|supprime|borra)\s*(?:ال)?(?:ملاحظ[ةه]|note|nota)\s*(?:رقم|number|#)?\s*(\d+)\s*$/i,
  listNotes: /(?:اعرض|عرض|افتح|show|open|list|montre|muestra)\s*(?:لي)?\s*(?:ال)?(?:ملاحظات|notes|notas)/i,
  listRem: /(?:اعرض|عرض|افتح|show|open|list|montre|muestra)\s*(?:لي)?\s*(?:ال)?(?:تذكيرات|reminders|rappels|recordatorios)/i,
  remind: /(?:ذكّ?رني|remind me|rappelle[- ]moi|recu[ée]rdame)/i,
  teach: /^(?:تعلّ?م|علّ?متك|learn|teach)\s*[:：]?\s*([\s\S]+?)\s*(?:=|->|=>|→|يعني)\s*([\s\S]+)$/i,
  name: /^(?:اسمي|my name is|je m'appelle|me llamo)\s+([^\n.!؟?]{1,40})/i,
  remember: /^(?:تذكّ?ر(?: أن| ان)?|remember(?: that)?)\s*[:：]?\s*([\s\S]{3,200})$/i,
  askName: /(?:ما اسمي|ما هو اسمي|من انا|من أنا|what(?:'s| is) my name|who am i)/i,
  time: /(?:كم الساعة|الساعة كام|كم الوقت|what time|what's the time|quelle heure|qu[ée] hora)/i,
  date: /(?:ما التاريخ|تاريخ اليوم|اليوم ايه|ما هو اليوم|what(?:'s| is) the date|what day|quel jour|qu[ée] d[ií]a)/i,
  calc: /^(?:احسب|حساب|calc(?:ulate)?|compute|calcule)\s*[:：]?\s*([\s\S]+)$/i,
  switch: /(?:غيّ?ر|بدّ?ل)\s*(?:ال)?شخصي[ةه]|switch character|change character|next character/i,
  wrong: /^(?:غلط|خطأ|خطا|wrong|incorrect)(?=[\s،,:：-]|$)\s*[،,:：-]?\s*(?:(?:ال)?(?:صحيح|[إا]جابة صحيحة)|correct(?: answer)?(?: is)?|it(?:'s| is))?\s*[:：]?\s*([\s\S]*)$/i,
  askWho: /^(?:اسأل|اسال|ask)\s+(?:(?:ال)?(?:جيميناي|جيمني|جمناي|gemini)|(?:ال)?(?:كلود|claude)|(?:ال)?(?:شات ?جي ?بي ?تي|شات|chat ?gpt|gpt|openai))\s*[:：]?\s*([\s\S]+)$/i,
  search: /^(?:ابحث(?:\s+لي)?(?:\s+عن)?|search(?:\s+for)?|look up|cherche|recherche|busca(?:r)?)\s*[:：]?\s*([\s\S]+)$/i
};
let lastQA = null;
function addNote(t) { const n = touch({ id: uid(), t: t.trim(), d: now(), done: false, del: false }); DB.notes.unshift(n); changed(); renderNotes(); return n; }
const noteAt = n => live(DB.notes)[n - 1];

function addReminder(task, date) {
  const r = touch({ id: uid(), nid: 1 + Math.floor(Math.random() * 2e9), t: task, at: date.getTime(), fired: false, del: false });
  DB.rems.push(r); changed(); renderRems(); schedAll(); return r;
}

async function local(text, viaVoice) {
  const t = T(); let m; const txt = digits(text.trim());
  if ((m = txt.match(RE.teach))) { kbPut(m[1].trim(), m[2].trim(), "taught"); return { a: t.taught }; }
  if ((m = txt.match(RE.name))) { const n = m[1].trim(); factPut("name", n); return { a: t.fact("name", n) }; }
  if (RE.askName.test(txt)) { const n = factGet("name"); return { a: n ? t.yourName(n) : t.noName }; }
  if ((m = txt.match(RE.remember))) { factPut("note", m[1].trim()); return { a: t.fact("note", m[1].trim()) }; }
  if (RE.remind.test(txt)) {
    const w = parseWhen(txt);
    if (!w.date) return { a: t.askWhen };
    if (w.date.getTime() <= now()) return { a: t.pastTime };
    let task = txt; w.used.forEach(u => task = task.replace(u, " "));
    task = task.replace(RE.remind, " ").replace(/^[\s،,:]*(?:(?:أن|ان|عن|to|about|de|que|para)\s+|ب(?=ال)|بـ|d')/i, "").replace(/\s+/g, " ").trim() || t.remDefault;
    addReminder(task, w.date); return { a: t.remSet(task, whenPhrase(w.date)) };
  }
  for (const re of RE.note) if ((m = txt.match(re))) { const n = addNote(m[1]); return { a: t.noteSaved(n.t) }; }
  if ((m = txt.match(RE.done))) { const n = noteAt(+m[1]); if (!n) return { a: t.noNote }; n.done = true; touch(n); changed(); renderNotes(); return { a: t.noteDone(m[1]) }; }
  if ((m = txt.match(RE.del))) { const n = noteAt(+m[1]); if (!n) return { a: t.noNote }; n.del = true; touch(n); changed(); renderNotes(); return { a: t.noteGone(m[1]) }; }
  if (RE.listNotes.test(txt)) { showView("notes"); return { a: t.notesCount(live(DB.notes).length) }; }
  if (RE.listRem.test(txt)) { showView("rem"); return { a: "" }; }
  if (RE.time.test(txt)) return { a: t.timeNow(new Date().toLocaleTimeString(LOC(), { hour: "numeric", minute: "2-digit" })) };
  if (RE.date.test(txt)) return { a: t.dateNow(new Date().toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })) };
  if (RE.switch.test(txt)) { cyclePersona(1); return { a: t.switched(persona().name) }; }
  if ((m = txt.match(RE.wrong)) && lastQA) {
    const fix = m[1].trim();
    if (fix) { kbPut(lastQA.q, fix, "taught"); return { a: t.wrongFixed }; }
    const e = live(DB.kb).find(x => x.type === "qa" && nrm(x.q) === nrm(lastQA.q)); if (e) { e.del = true; touch(e); changed(); }
    return { a: t.wrongDropped };
  }
  const cm = txt.match(RE.calc);
  const cv = calc(cm ? cm[1] : txt);
  if (cv != null && (cm || /^[\d\s+\-*/().×÷x^%,]+$/i.test(txt) || /^\d+(?:\.\d+)?\s*%\s*(?:من|of)\s*\d+(?:\.\d+)?$/i.test(txt))) return { a: `${cv.toLocaleString(LOC(), { maximumFractionDigits: 8 })}` };
  return null;
}

async function handle(raw, viaVoice) {
  const text = raw.trim(); if (!text) return;
  await stopSpeaking();
  const t = T();
  pushMsg("u", text);
  const finish = async (a, extra) => {
    if (!a) return;
    pushMsg("a", clean(a), extra);
    if (S.speak === "always" || (S.speak === "auto" && viaVoice)) speak(a);
  };
  setState("thinking");
  try {
    const l = await local(text, viaVoice);
    if (l) { await finish(l.a); return; }
    let q = text, only = null, m;
    if ((m = text.match(RE.askWho))) {
      q = m[1]; const w = text.toLowerCase();
      only = /gemini|جيمين|جيمني|جمناي/.test(w) ? "gemini" : /claude|كلود/.test(w) ? "claude" : "openai";
    }
    const online = navigator.onLine !== false;
    // 1) memory first
    if (!only && S.memFirst) {
      const k = kbFind(q, false);
      if (k) { k.uses = (k.uses || 0) + 1; changed(); lastQA = { q }; await finish(k.a, { src: "memory", q }); return; }
    }
    // 2) AI assistants
    if (online) {
      const wantWiki = (m = text.match(RE.search));
      const hasKey = Object.values(S.keys).some(Boolean);
      if (!wantWiki && hasKey) {
        const r = await askAI(q, only);
        if (r) {
          lastQA = { q };
          if (S.learn && toks(q).size >= 2 && r.a.length < 700) kbPut(q, clean(r.a), "auto");
          await finish(r.a, { src: r.src, q }); return;
        }
      }
      const w = await askWiki(wantWiki ? m[1] : q);
      if (w) { lastQA = { q }; if (!wantWiki && !hasKey) toast(t.noAI); await finish(w, { src: "wiki", q }); return; }
    }
    // 3) offline fallback: closest memory
    const k2 = kbFind(q, true);
    if (k2) { lastQA = { q }; await finish(k2.a, { src: "memory", q }); return; }
    await finish(online ? t.nothing : t.offlineNoAnswer);
  } finally { setState(""); }
}

$("#composer").addEventListener("submit", e => { e.preventDefault(); const v = $("#txt").value; $("#txt").value = ""; handle(v, false); });
$("#mic").addEventListener("click", () => micTap(txt => handle(txt, true)));
$("#prevP").addEventListener("click", () => cyclePersona(-1));
$("#nextP").addEventListener("click", () => cyclePersona(1));

/* ================= notes ================= */
function renderNotes() {
  const t = T(), arr = live(DB.notes);
  $("#noteList").innerHTML = arr.length ? arr.map((n, i) => `
    <div class="row ${n.done ? "done" : ""}">
      <button class="ck ${n.done ? "on" : ""}" data-n="${n.id}" role="checkbox" aria-checked="${n.done}" aria-label="done">${ic("check")}</button>
      <div class="rt"><span class="tx">${esc(n.t)}</span><div class="rm">${i + 1} · ${esc(new Date(n.d).toLocaleDateString(LOC(), { day: "numeric", month: "short" }))}</div></div>
      <button class="del" data-nd="${n.id}" aria-label="delete">${ic("trash")}</button>
    </div>`).join("") : `<div class="empty">${esc(t.notesEmpty)}</div>`;
}
$("#noteList").addEventListener("click", e => {
  const c = e.target.closest("[data-n]"), d = e.target.closest("[data-nd]");
  if (c) { const n = DB.notes.find(x => x.id === c.dataset.n); n.done = !n.done; touch(n); changed(); renderNotes(); }
  if (d) { const n = DB.notes.find(x => x.id === d.dataset.nd); n.del = true; touch(n); changed(); renderNotes(); }
});
const addNoteFromInput = () => { const v = $("#noteTxt").value.trim(); if (v) { addNote(v); $("#noteTxt").value = ""; } };
$("#noteAdd").addEventListener("click", addNoteFromInput);
$("#noteTxt").addEventListener("keydown", e => { if (e.key === "Enter") addNoteFromInput(); });
$("#noteMic").addEventListener("click", () => micTap(txt => { addNote(txt); toast(T().noteSaved(txt)); }));

/* ================= reminders ================= */
function localISO(d) { const p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }
function renderRems() {
  const t = T(), arr = live(DB.rems).sort((a, b) => a.fired - b.fired || a.at - b.at);
  if (!$("#remAt").value) $("#remAt").value = localISO(new Date(now() + 3600e3));
  $("#remList").innerHTML = arr.length ? arr.map(r => `
    <div class="row ${r.fired ? "done" : ""}">
      <span class="ck ${r.fired ? "on" : ""}" aria-hidden="true">${ic(r.fired ? "check" : "bell")}</span>
      <div class="rt"><span class="tx">${esc(r.t)}</span><div class="rm">${esc(fmtWhen(new Date(r.at)))}</div></div>
      <button class="del" data-rd="${r.id}" aria-label="delete">${ic("trash")}</button>
    </div>`).join("") : `<div class="empty">${esc(t.remsEmpty)}</div>`;
}
$("#remList").addEventListener("click", e => {
  const d = e.target.closest("[data-rd]"); if (!d) return;
  const r = DB.rems.find(x => x.id === d.dataset.rd); r.del = true; touch(r); changed(); renderRems(); schedAll();
});
$("#remAdd").addEventListener("click", () => {
  const task = $("#remTxt").value.trim() || T().remDefault, v = $("#remAt").value;
  const d = v ? new Date(v) : null;
  if (!d || isNaN(d) || d.getTime() <= now()) { toast(T().pastTime); return; }
  addReminder(task, d); $("#remTxt").value = ""; toast(T().remSet(task, whenPhrase(d)));
});
$("#remTxt").addEventListener("keydown", e => { if (e.key === "Enter") $("#remAdd").click(); });
$("#remAt").addEventListener("focus", e => { if (!e.target.value) e.target.value = localISO(new Date(now() + 3600e3)); });

/* native scheduling + in-app ticking */
let schedTimer = null;
function schedAll() { clearTimeout(schedTimer); schedTimer = setTimeout(doSched, 400); }
async function exactOK() { try { const L = P_("LocalNotifications"); const r = await L.checkExactNotificationSetting(); return r.exact_alarm === "granted"; } catch (e) { return false; } }
async function doSched() {
  const L = P_("LocalNotifications"); if (!NATIVE || !L) return;
  try {
    const pend = (await L.getPending()).notifications || [];
    if (pend.length) await L.cancel({ notifications: pend.map(n => ({ id: n.id })) });
    const exact = await exactOK(), P = persona();
    const list = live(DB.rems).filter(r => !r.fired && r.at > now() + 1000).sort((a, b) => a.at - b.at).slice(0, 60);
    if (!list.length) return;
    await L.schedule({
      notifications: list.map(r => ({
        id: r.nid, title: P.name, body: r.t, schedule: { at: new Date(r.at), allowWhileIdle: true }, isExactNotification: exact
      }))
    });
  } catch (e) { }
}
async function fireDue() {
  const due = live(DB.rems).filter(r => !r.fired && r.at <= now());
  if (!due.length) return;
  for (const r of due) {
    r.fired = true; touch(r);
    const msg = T().remFire(r.t);
    pushMsg("a", msg);
    if (S.speak !== "off") speak(msg);
    if (!NATIVE && "Notification" in window && Notification.permission === "granted") { try { new Notification(persona().name, { body: r.t }); } catch (e) { } }
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  }
  changed(); renderRems();
}
setInterval(fireDue, 1500);

/* ================= characters ================= */
const HAIR = ["long", "short", "bun", "hijab", "none"], OUT = ["dress", "pants"], TONES = ["friendly", "concise", "formal", "playful"];
function renderChars() {
  const arr = live(DB.personas), cur = persona();
  $("#tiles").innerHTML = arr.map(p => `<button class="tile ${p.id === cur.id ? "on" : ""}" data-p="${p.id}" style="--tc:${fixAccent(p.accent)}"><span class="face">${smallFace(p)}</span>${esc(p.name)}</button>`).join("") +
    `<button class="tile add" data-add="1"><span class="face">${ic("plus")}</span>${esc(T().add)}</button>`;
  renderEditor();
}
function renderEditor() {
  const t = T(), P = persona();
  const seg = (k, list, pre) => `<div class="seg">${list.map(v => `<button class="sg ${P[k] === v ? "on" : ""}" data-k="${k}" data-v="${v}">${esc(t[pre + v])}</button>`).join("")}</div>`;
  $("#editor").innerHTML = `
    <div class="fr"><label for="e-name">${esc(t.name)}</label><input id="e-name" type="text" value="${esc(P.name)}" data-k="name"></div>
    <div class="fr"><label>${esc(t.hs)}</label>${seg("hs", HAIR, "hs_")}</div>
    <div class="fr"><label>${esc(t.hairc)}</label><input type="color" value="${P.hair}" data-k="hair"></div>
    <div class="fr"><label>${esc(t.skin)}</label><input type="color" value="${P.skin}" data-k="skin"></div>
    <div class="fr"><label>${esc(t.ot)}</label>${seg("ot", OUT, "ot_")}</div>
    <div class="fr"><label>${esc(t.outfit)}</label><input type="color" value="${P.outfit}" data-k="outfit"></div>
    <div class="fr"><label>${esc(t.glasses)}</label><button class="sw" data-k="glasses" role="switch" aria-checked="${!!P.glasses}"></button></div>
    <div class="fr"><label>${esc(t.accent)}</label><input type="color" value="${P.accent}" data-k="accent"></div>
    <div class="fr"><label>${esc(t.tone)}</label>${seg("tone", TONES, "tone_")}</div>
    <div class="fr"><label>${esc(t.voice)}</label><input type="range" min="0.6" max="1.5" step="0.05" value="${P.pitch}" data-k="pitch"></div>
    <div class="fr"><button class="btn danger" id="delP" style="flex:1">${esc(t.del)}</button></div>`;
}
$("#tiles").addEventListener("click", e => {
  const b = e.target.closest(".tile"); if (!b) return;
  if (b.dataset.add) {
    const p = touch(Object.assign({}, DEFAULT_PERSONAS()[0], { id: "p-" + uid(), name: T().newname }));
    DB.personas.push(p); S.persona = p.id;
  } else S.persona = b.dataset.p;
  saveSettings(); changed(); renderStage(); renderChars();
});
function editApply(k, v) {
  const P = persona(); P[k] = v; touch(P); changed();
  renderStage();
  const tile = $(`.tile[data-p="${P.id}"]`);
  if (tile) { tile.style.setProperty("--tc", fixAccent(P.accent)); tile.innerHTML = `<span class="face">${smallFace(P)}</span>${esc(P.name)}`; }
}
$("#editor").addEventListener("input", e => {
  const k = e.target.dataset.k; if (!k) return;
  editApply(k, k === "pitch" ? parseFloat(e.target.value) : e.target.value);
});
$("#editor").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.classList.contains("sg")) { editApply(b.dataset.k, b.dataset.v); renderEditor(); }
  else if (b.classList.contains("sw")) { editApply("glasses", !persona().glasses); renderEditor(); }
  else if (b.id === "delP") {
    if (live(DB.personas).length < 2) return;
    const P = persona(); P.del = true; touch(P); changed();
    S.persona = live(DB.personas)[0].id; saveSettings(); renderStage(); renderChars();
  }
});

/* ================= settings ================= */
function renderMem() {
  const t = T(), facts = live(DB.kb).filter(e => e.type === "fact"), qa = live(DB.kb).filter(e => e.type === "qa").sort((a, b) => b.ts - a.ts).slice(0, 60);
  const row = e => `<div class="mi"><div class="t">${e.type === "fact" ? esc(e.k === "name" ? t.name + ": " + e.v : e.v) : esc(e.q) + "<br><span style='color:var(--muted)'>" + esc(String(e.a).slice(0, 110)) + "</span>"}</div><button class="del" data-kd="${e.id}" aria-label="delete">${ic("trash")}</button></div>`;
  $("#memList").innerHTML = (facts.length || qa.length) ? (facts.length ? `<div class="mh">${esc(t.memFacts)}</div>` + facts.map(row).join("") : "") + (qa.length ? `<div class="mh">${esc(t.memQA)}</div>` + qa.map(row).join("") : "") : `<div class="empty">${esc(t.memEmpty)}</div>`;
}
$("#memList").addEventListener("click", e => { const d = e.target.closest("[data-kd]"); if (!d) return; const k = DB.kb.find(x => x.id === d.dataset.kd); k.del = true; touch(k); changed(); renderMem(); });
function renderSettings() {
  $("#kClaude").value = S.keys.claude; $("#mClaude").value = S.models.claude;
  $("#kGemini").value = S.keys.gemini; $("#mGemini").value = S.models.gemini;
  $("#kOpenai").value = S.keys.openai; $("#mOpenai").value = S.models.openai;
  $("#swLearn").setAttribute("aria-checked", S.learn); $("#swMem").setAttribute("aria-checked", S.memFirst);
  $("#sbUrl").value = S.sbUrl; $("#sbKey").value = S.sbKey; $("#sbEmail").value = S.sbEmail;
  renderMem(); updAcc();
}
const bindVal = (id, fn) => $(id).addEventListener("change", e => { fn(e.target.value.trim()); saveSettings(); });
bindVal("#sLang", v => { S.lang = v; applyLang(); renderAll(); });
bindVal("#sSpeak", v => S.speak = v);
bindVal("#kClaude", v => S.keys.claude = v); bindVal("#mClaude", v => S.models.claude = v || "claude-haiku-5-5");
bindVal("#kGemini", v => S.keys.gemini = v); bindVal("#mGemini", v => S.models.gemini = v || "gemini-2.5-flash");
bindVal("#kOpenai", v => S.keys.openai = v); bindVal("#mOpenai", v => S.models.openai = v || "gpt-4o-mini");
bindVal("#sbUrl", v => { S.sbUrl = v.replace(/\/+$/, ""); sbInit(); }); bindVal("#sbKey", v => { S.sbKey = v; sbInit(); });
bindVal("#sbEmail", v => S.sbEmail = v);
$("#swLearn").addEventListener("click", e => { S.learn = !S.learn; e.currentTarget.setAttribute("aria-checked", S.learn); saveSettings(); });
$("#swMem").addEventListener("click", e => { S.memFirst = !S.memFirst; e.currentTarget.setAttribute("aria-checked", S.memFirst); saveSettings(); });

$("#bPerm").addEventListener("click", async () => {
  const t = T(); let ok = false;
  try {
    const L = P_("LocalNotifications");
    if (NATIVE && L) { const r = await L.requestPermissions(); ok = r.display === "granted"; if (ok && !(await exactOK())) { toast(t.exactHint); try { await L.changeExactNotificationSetting(); } catch (e) { } } }
    else if ("Notification" in window) ok = (await Notification.requestPermission()) === "granted";
  } catch (e) { }
  toast(ok ? t.notifOk : t.notifNo); if (ok) schedAll();
});
$("#bTest").addEventListener("click", async () => {
  const t = T();
  try {
    const L = P_("LocalNotifications");
    if (NATIVE && L) await L.schedule({ notifications: [{ id: 7, title: persona().name, body: t.testBody, schedule: { at: new Date(now() + 4000), allowWhileIdle: true }, isExactNotification: false }] });
    else if ("Notification" in window && Notification.permission === "granted") setTimeout(() => new Notification(persona().name, { body: t.testBody }), 3000);
    else toast(t.notifNo);
  } catch (e) { toast(t.notifNo); }
});

/* ================= Supabase sync ================= */
let sb = null, session = null, syncing = false, syncT = null;
const KINDS = { note: "notes", rem: "rems", persona: "personas", kb: "kb" };
function sbInit() {
  sb = null; session = null;
  if (!S.sbUrl || !S.sbKey || !window.supabase) { updAcc(); return; }
  try {
    sb = window.supabase.createClient(S.sbUrl, S.sbKey, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "asst.sb" } });
    sb.auth.getSession().then(({ data }) => { session = data.session; updAcc(); if (session) syncSoon(); }).catch(() => { });
    sb.auth.onAuthStateChange((_e, s) => { session = s; updAcc(); });
  } catch (e) { sb = null; }
}
function updAcc() {
  const t = T(), el = $("#accStatus"); if (!el) return;
  const last = DB.meta.lastSync ? " · " + t.syncOk(new Date(DB.meta.lastSync).toLocaleString(LOC(), { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })) : "";
  el.textContent = session ? t.signedIn(session.user.email) + last : t.signedOut;
}
function syncSoon() { clearTimeout(syncT); syncT = setTimeout(sync, 2500); }
async function sync(manual) {
  const t = T();
  if (!sb || !session) return;
  if (navigator.onLine === false) { if (manual) toast(t.needNet); return; }
  if (syncing) return; syncing = true;
  try {
    const since = DB.meta.lastSync || 0, started = now(), pulled = new Set();
    let from = 0, any = false;
    for (; ;) {
      const { data, error } = await sb.from("items").select("kind,id,data,upd").gt("upd", since).order("upd").range(from, from + 499);
      if (error) throw error;
      for (const row of data) {
        const arr = DB[KINDS[row.kind]]; if (!arr) continue;
        const i = arr.findIndex(x => x.id === row.id);
        if (i < 0) { arr.push(row.data); any = true; } else if ((arr[i].upd || 0) < row.upd) { arr[i] = row.data; any = true; }
        pulled.add(row.kind + row.id + row.upd);
      }
      if (data.length < 500) break; from += 500;
    }
    const rows = [];
    for (const [kind, key] of Object.entries(KINDS)) for (const o of DB[key]) if ((o.upd || 0) > since && !pulled.has(kind + o.id + o.upd)) rows.push({ kind, id: o.id, data: o, upd: o.upd });
    for (let i = 0; i < rows.length; i += 200) {
      const { error } = await sb.from("items").upsert(rows.slice(i, i + 200), { onConflict: "user_id,kind,id" });
      if (error) throw error;
    }
    DB.meta.lastSync = started - 60000; saveDB(); updAcc();
    if (any) { if (!live(DB.personas).length) DB.personas = DEFAULT_PERSONAS(); renderAll(); schedAll(); }
    if (manual) toast(t.syncOk(new Date().toLocaleTimeString(LOC(), { hour: "numeric", minute: "2-digit" })));
  } catch (e) { if (manual) toast(t.syncFail); }
  finally { syncing = false; }
}
async function auth(kind) {
  const t = T();
  if (!S.sbUrl || !S.sbKey) { toast(t.needSb); return; }
  if (!sb) sbInit();
  const email = $("#sbEmail").value.trim(), pass = $("#sbPass").value;
  if (!email || !pass) { toast(t.needLogin); return; }
  if (navigator.onLine === false) { toast(t.needNet); return; }
  S.sbEmail = email; saveSettings();
  try {
    if (kind === "in") {
      const { data, error } = await sb.auth.signInWithPassword({ email, password: pass }); if (error) throw error;
      session = data.session; updAcc(); sync(true);
    } else {
      const { data, error } = await sb.auth.signUp({ email, password: pass }); if (error) throw error;
      if (data.session) { session = data.session; updAcc(); sync(true); } else toast(t.confirmMail);
    }
    $("#sbPass").value = "";
  } catch (e) { toast(t.authFail(e.message || "")); }
}
$("#bIn").addEventListener("click", () => auth("in"));
$("#bUp").addEventListener("click", () => auth("up"));
$("#bSync").addEventListener("click", () => sync(true));
$("#bOut").addEventListener("click", async () => { try { if (sb) await sb.auth.signOut(); } catch (e) { } session = null; updAcc(); });

/* ================= network + boot ================= */
function netUI() { $("#net").hidden = navigator.onLine !== false; if (navigator.onLine !== false) syncSoon(); }
addEventListener("online", netUI); addEventListener("offline", netUI);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { fireDue(); syncSoon(); } });
$("#nav").addEventListener("click", e => { const b = e.target.closest("button"); if (b) showView(b.dataset.v); });

function renderAll() { applyLang(); renderStage(); renderChat(); renderNotes(); renderRems(); if ($("#v-chars").classList.contains("on")) renderChars(); if ($("#v-set").classList.contains("on")) renderSettings(); }
(function boot() {
  fillIcons(); applyLang(); renderStage(); netUI();
  if (!DB.chat.length) pushMsg("a", T().hi(persona().name)); else renderChat();
  renderNotes(); renderRems(); sbInit(); schedAll(); fireDue();
  if (window.speechSynthesis) speechSynthesis.getVoices();
  window.__asst = { handle, local, parseWhen, calc, kbFind, DB, S };
})();
