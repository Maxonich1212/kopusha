import { DICT, TOPN, EXP, INC, SAV, OWN, DEBT, FIX, KIND } from "./dict.js";
export { EXP, INC, SAV, OWN, DEBT, FIX };
const DAY = 864e5;
export const num = s => Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / DAY);
export const iso = n => new Date(n * DAY).toISOString().slice(0, 10);
export const ymd = n => { const d = new Date(n * DAY); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
export const date = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / DAY);
export const dim = (y, m) => ymd(date(y, m + 1, 0))[2];
export const todayIso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const MONTHS = "январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь".split(" ");
export const MONTHS_OF = "января февраля марта апреля мая июня июля августа сентября октября ноября декабря".split(" ");
export const MONTHS_IN = "январе феврале марте апреле мае июне июле августе сентябре октябре ноябре декабре".split(" ");
export const dayName = n => { const [, m, d] = ymd(n); return `${d} ${MONTHS_OF[m - 1]}`; };
export const rub = x => `${Math.round(Math.abs(x)).toString().replace(/\B(?=(\d{3})+$)/g, "\u00a0")}\u00a0₽`;
export const signed = x => (Math.round(x) < 0 ? "−" : "") + rub(x);
export const r10 = x => Math.floor(x / 10) * 10;
export const plural = (n, a, b, c) => { const t = Math.abs(n) % 100, o = t % 10; return `${n} ${t > 10 && t < 15 ? c : o === 1 ? a : o > 1 && o < 5 ? b : c}`; };
export const days = n => plural(n, "день", "дня", "дней");
const sum = a => a.reduce((s, x) => s + x, 0);
const N = x => (typeof x === "number" && isFinite(x) ? x : 0);
export const norm = t => String(t ?? "").toLowerCase().replace(/ё/g, "е").replace(/₽/g, " ").replace(/\s+/g, " ").trim();
function times(h) {
const m = /^(.*?) по (\d.*)$/.exec(h); if (!m || !/^\d+([.,]\d+)?$/.test(m[2].replace(/ |рублей|рубля|руб|р/g, "").replace(/\.$/, ""))) return 1;
const w = m[1].replace(/ шт/g, "").trim().split(" "), q = [w[0], w.at(-1)].find(x => /^\d+$/.test(x)); return q > 0 && q < 100 ? +q : 1;
}
const FOREIGN = / ?[€$₸]| (?:евро|доллар|долл|бакс|тенге|usd|eur|kzt)/g;
export const foreign = t => { const s = norm(t); FOREIGN.lastIndex = 0; return /\d/.test(s) && FOREIGN.test(s); };
const TERM = / на (\d{1,2}) (день|дня|дней|недел|месяц|год|лет)/g, TERMD = { "недел": 7, "месяц": 30, "год": 365, "лет": 365 }, TERMW = [[" сразу ", 1], [" на неделю ", 7], [" на две недели ", 14], [" на месяц ", 30], [" на год ", 365]];
const term = h => { let q = 0, n = 0; for (const m of ` ${h}`.matchAll(TERM)) { q = Math.max(q, +m[1]); n = Math.max(n, +m[1] * (TERMD[m[2]] || 1)); } return [q, n]; };
export const span = h => { const n = term(h)[1]; return n || Math.max(0, ...TERMW.map(([w, d]) => (` ${h} `.includes(w) ? d : 0))); };
export function amount(text) {
const h = norm(text); if (/\d.*\+.*\d/.test(h)) return 0;
const q = term(h)[0], w = ` ${(q ? ` ${h} `.split(` на ${q} `).join(" ") : h).replace(FOREIGN, " 0 ").replace(/ до /g, " до x")} `.replace(/,/g, ".")
.replace(/(\d)\s*(?:млн|миллион\S*)\.?(?=\s)/g, "$1e6").replace(/(\d)\s*(?:тыс|тысяч\S*|к|k)\.?(?=\s)/g, "$1e3")
.replace(/(\d)\s*(?:рублей|рубля|рубль|руб|р)\.?(?=\s)/g, "$1 ").replace(/\.\s/g, " ").replace(/[+\-−]/g, "").trim().split(/\s+/);
for (let i = w.length - 1; i >= 0; i--) {
if (!/^\d+(\.\d+)?(e[36])?$/.test(w[i])) continue;
let s = w[i];
if (/^\d{3}(\.\d+)?$/.test(s)) for (let j = i - 1; j >= 0 && /^\d{1,3}$/.test(w[j]); j--) { s = w[j] + s; if (w[j].length < 3) break; }
return Math.round(Number(s) * times(h) * 100) / 100;
}
return 0;
}
export const money = x => { const s = String(x ?? "").trim(); if (s === "") return null; const v = amount(s); return v ? (/^[-−]/.test(s) ? -v : v) : /^0+([.,]0*)?$/.test(s) ? 0 : null; };
export const only = (v, mode) => mode === "numeric" ? v.replace(/\D/g, "") : v.replace(/[^\d\s.,\-−₽a-zа-яё]/gi, "").replace(/[a-zа-яё₽]+/gi, (w, at, all) => /\d\s*$/.test(all.slice(0, at)) ? (w.match(/^(?:тыс|ты|т|млн|мл|м|к|k|руб|ру|р|₽)/i) || [""])[0] : "").replace(/(?!^)[-−]/g, "");
export const badMoney = (raw, minus) => { const s = String(raw ?? "").trim(); if (!s) return ""; const v = money(s); return v === null ? "Тут нужно число, например 5 000" : v < 0 && !minus ? "Сумма не бывает меньше нуля" : Math.abs(v) > 1e11 ? "Слишком большая сумма, проверь нули" : ""; };
const starts = (h, w) => { if (w === "") return false; const t = ` ^ ${h} `, p = ` ${w}`; if (!p.includes("*")) return t.includes(p); let i = 0; for (const x of p.split("*")) { const k = t.indexOf(x, i); if (k < 0) return false; i = k + x.length; } return true; };
const TOPW = DICT.slice(0, TOPN), REST = DICT.slice(TOPN);
export const wkey = w => { const s = norm(w); return s.length > 4 && /[аяоеиыуюь]$/.test(s) ? s.slice(0, -1) : s; };
export const wordOf = (text, own = []) => { const h = norm(text).replace(/\+/g, " "); return own.find(o => o.cat && starts(h, wkey(o.w))); };
export function category(text, own = []) {
const h0 = norm(text), h = h0.replace(/\+/g, " "); if (!h.trim()) return "";
const hit = TOPW.find(([w]) => starts(h, w)) || own.map(o => [wkey(o.w), o.cat]).find(([w, c]) => c && starts(h, w)) || REST.find(([w]) => starts(h, w));
const c = hit ? hit[1] : "Разное";
return !h0.includes("+") ? c : kindOf(c) === "Расход" ? "Другой доход" : c === FIX[0] ? FIX[1] : c;
}
export const kindOf = c => (Object.hasOwn(KIND, c) ? KIND[c] : "Расход");
export const SIGN = { "Доход": 1, "Возврат": 1, "Вернули": 1, "Взял": 1, "Плюс": 1, "Расход": -1, "Отложено": -1, "Дал": -1, "Отдал": -1, "Минус": -1, "Перевод": 0 };
export const keyOf = (name, word) => { const s = String(word || "") || (name.length > 4 ? name.slice(0, -1) : name); return s.toLowerCase().replace(/ё/g, "е").trim(); };
export function readEntry(r, own = []) {
const s = amount(r.text), cat = r.cat || category(r.text, own);
return { ...r, n: num(r.d), h: norm(r.text), sum: s, cat, type: s > 0 ? kindOf(cat) : "" };
}
const WEEK = [["воскресенье"], ["понедельник"], ["вторник"], ["среду", "среда"], ["четверг"], ["пятницу", "пятница"], ["субботу", "суббота"]], WHEN = /(^|\s)(позавчера|вчера|сегодня|во?\s+(?:понедельник|вторник|среду|четверг|пятницу|субботу|воскресенье))(?=$|[\s:,.])[:,.]?/i;
const ONES = "ноль один два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать".split(" "), TENS = "двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто".split(" "), HUND = "сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот".split(" ");
const WORDS = new Map([...ONES.map((w, i) => [w, i]), ...TENS.map((w, i) => [w, 20 + i * 10]), ...HUND.map((w, i) => [w, 100 + i * 100]), ["одна", 1], ["одну", 1], ["две", 2], ["полторы", 1.5]]), KILO = /^(тысяч[аиуе]?|тыщ[аиу]?|тыс)$/, MEGA = /^миллион(а|ов)?$/;
export function digits(text) {
const w = String(text).split(/(\s+|[,;.])/), out = []; let run = [], all = 0, cur = 0, big = false;
const end = () => { if (run.length) { const v = all + cur, gap = run.at(-1).trim() === "" ? run.pop() : ""; out.push(...(v >= 10 || big ? [String(Math.round(v))] : run), gap); } run = []; all = cur = 0; big = false; };
for (const t of w) { const k = t.toLowerCase().replace(/ё/g, "е"); if (run.length && /^\s+$/.test(t)) { run.push(t); continue; } if (WORDS.has(k)) { run.push(t); cur += WORDS.get(k); } else if (KILO.test(k) && (run.length || !/\d\s*$/.test(out.join("")))) { run.push(t); all += (cur || 1) * 1e3; cur = 0; big = true; } else if (run.length && MEGA.test(k)) { run.push(t); all += (cur || 1) * 1e6; cur = 0; big = true; } else { end(); out.push(t); } }
end(); return out.join("").replace(/\s+/g, " ").trim();
}
const NUM = "\\d{1,3}(?:[ \\u00a0]\\d{3})+(?!\\d)|\\d+", ADD = new RegExp(`(?:${NUM})(?:\\s*\\+\\s*(?:${NUM}))+(?=\\s*(?:₽|руб\\S*|р)?\\s*(?:$|[,;\\n]))`, "g"), num1 = s => +s.replace(/\D/g, "");
const CASH = /(?<![\p{L}\d.,:])(\d{1,3}(?:[ \u00a0]\d{3})+(?!\d)|\d+(?:[.,]\d{1,2})?)(?![\d:])(?:\s*(тыс(?:яч\p{L}*)?|тыщ\p{L}*|к|k|млн|миллион\p{L}*)(?!\p{L}))?(?:\.?\s*(₽|руб(?:л\p{L}*)?|р)(?!\p{L})\.?)?/giu;
const UNIT = /^(кг|г|гр|грамм\S*|килограмм\S*|кило|л|мл|литр\S*|шт|штук\S*|лет|года?|году|годов|дн[яей]+|день|недел\S*|месяц\S*|час(а|ов)?|мин|минут\S*|раза?|человек\S*|км|м|см|мм|метр\S*|%|процент\S*|размера?|этаж\S*|числа|градус\S*|ватт?|гб|тб|gb|tb|коп\S*|таблет\S*|листов|январ\S*|феврал\S*|марта|апрел\S*|мая|июн\S*|июл\S*|август\S*|сентябр\S*|октябр\S*|ноябр\S*|декабр\S*)[.,]?$/i, NOSUM = /^(дома?|№|номер\S*|размер\S*|рейс\S*|поезд|маршрут\S*|кабинет\S*|палат\S*|аи|корпус|квартал|до|с|к)$/i;
function sums(s) {
const out = []; for (const m of s.matchAll(CASH)) {
const cur = !!(m[2] || m[3]), at = m.index, end = at + m[0].length, v = +m[1].replace(/[ \u00a0]/g, "").replace(",", ".") * (/^(тыс|тыщ|к|k)/i.test(m[2] || "") ? 1e3 : m[2] ? 1e6 : 1), next = /^\s*(\S+)/.exec(s.slice(end))?.[1] || "", prev = /(\S+)\s*$/.exec(s.slice(0, at))?.[1] || "";
if (!cur && (v < 20 || UNIT.test(next) || v < 1000 && NOSUM.test(prev) || /^бензин/i.test(prev) && /^(92|95|98|100)$/.test(m[1]) || /^(телевизор|телек|монитор)/i.test(prev) && v < 120)) continue; if (out.length && !/[\p{L}+]/u.test(s.slice(out.at(-1).end, at))) out.pop(); out.push({ at, end, v, cur });
} return out;
}
const AND = "(?:и|а|а также|также|тоже|ещё|еще|потом|затем|плюс|ну|далее|после)", JOIN = new RegExp(`^\\s*(?:(?:\\+|${AND}(?=\\s))\\s*)+`, "i"), ENDJOIN = new RegExp(`\\s*(?:(?:\\+|(?<=\\s)${AND})\\s*)*$`, "i"), INJOIN = new RegExp(`\\s${AND}\\s+(?=\\S)`, "i"), PREP = /^(в|во|на|за|для|до|от|из|с|со|у|по|к|ко|про|через|под)$/i, DAYS = /^\s*(?:вчера|позавчера|сегодня|во?\s+(?:понедельник|вторник|среду|четверг|пятницу|субботу|воскресенье))(?=\s|$)/i, FILL = /(^|\s)(я|мы|ну|так|вот|потратил[аи]?|заплатил[аи]?|купил[аи]?|отдал[аи]?|ушло|сегодня|вчера|позавчера)(?=\s|$)/gi;
const VERB = /^(отложил|отдал|вернул|дал|занял|скинул|перев[её]л)[аи]?$/i;
const item = t => t.replace(FILL, " ").split(/\s+/).some(w => !PREP.test(w) && /\p{L}{2}/u.test(w));
export function commas(text, own = [], { free = false, know = t => category(t, own) !== "Разное" } = {}) {
text = text.replace(/(\d)\s*(?:руб[а-яё]*|р|₽)\.?\s+(\d{1,2})\s*коп[а-яё]*\.?/gi, (m, a, b) => `${a},${b.padStart(2, 0)}`); if (free) text = text.replace(/(\d\s*(?:руб|р|тыс))\./gi, "$1").replace(/(\d|₽|[а-яёa-z]{2})[.!?]+\s+(?=[а-яёa-z])/gi, "$1, ");
return text.split(/(,(?!\d)|;|\n)/).map((s, n) => {
if (n % 2) return s; const M = sums(s); if (M.length < 2) return s; const gaps = M.slice(1).map((m, i) => s.slice(M[i].end, m.at)), first = !item(s.slice(0, M[0].at)) && item(s.slice(M.at(-1).end)) && gaps.every(item); let out = "", from = 0;
for (let i = 1; i < M.length; i++) {
const L = M[i - 1], B = gaps[i - 1], left = s.slice(from, L.end); let a, b, sure = L.cur || first;
if (first) { a = ENDJOIN.exec(B).index; b = B.length; } else {
a = b = DAYS.exec(B)?.[0].length || (VERB.test(left.slice(0, L.at - from).trim()) && /^\s*\S+\s+\p{L}/u.test(B) && !JOIN.test(B) ? /^\s*\S+/.exec(B)[0].length : 0); let rest = B.slice(a); const j = JOIN.exec(rest);
if (j) { b += j[0].length; sure = true; } else { const w = rest.trim().split(/\s+/); if (!/\p{L}/u.test(rest)) continue; if (PREP.test(w[0])) { const q = INJOIN.exec(rest); if (q) { a += q.index; b = a + q[0].length; sure = true; } else if (!free && !sure) continue; else if (w.length > 2) { a = b = a + /^\s*\S+\s+\S+/.exec(rest)[0].length; } else if (!/^(за|на)$/i.test(w[0])) continue; } }
}
const right = s.slice(L.end + b, M[i].end); if (!sure) { const x = know(left), y = know(right); if (!(x && y) && !(L.v >= 100 && (x || y || M.length > 2 || free) && (x || free || M[i].v < L.v * 20)) && !(free && M.length > 2)) continue; }
out += s.slice(from, L.end + a) + ", "; from = L.end + b; while (s[from] === " ") from++;
}
return out + s.slice(from);
}).join("");
}
export function due(text, T) {
const m = /\s+до\s+(\d{1,2})(?:\.(\d{1,2})(?:\.(\d{4}|\d{2}))?|\s+([а-яё]{3,}))?(?:\s+числа)?(?=$|[\s,.])/i.exec(text); if (!m) return [text, null]; const [Y, M, D] = ymd(T), d = +m[1], w = m[4]?.toLowerCase(), i = w && w !== "числа" ? MONTHS_OF.findIndex(x => x.slice(0, 3) === w.slice(0, 3)) + 1 : +m[2] || 0;
if (!d || d > 31 || i > 12 || w && w !== "числа" && !i) return [text, null]; let y = m[3] ? +m[3] % 100 + 2000 : Y, k = i || M; if (!m[3] && !i && d < D) k++; else if (!m[3] && i && date(y, k, d) < T) y++;
const [y2, m2] = ymd(date(y, k, 1)); return [(text.slice(0, m.index) + text.slice(m.index + m[0].length)).trim(), iso(date(y2, m2, Math.min(d, dim(y2, m2))))];
}
export function priced(text, own = []) {
const h = norm(text), o = wordOf(text, own.filter(o => o.price > 0)); if (!o) return text; const m = /^(\d{1,2})\s+\S/.exec(h);
return !/\d/.test(h) ? `${text} ${o.price}` : m && !/\d/.test(h.slice(m[1].length)) && +m[1] > 0 ? `${text} по ${o.price}` : text;
}
export function parts(text, today, day = today, own = [], how = {}) {
if (/ по \d/.test(text)) text = text.replace(/^\s*([а-яё]+)(?=\s)/i, (m, w) => { const n = WORDS.get(w.toLowerCase()); return n > 1 && n % 1 === 0 ? n : m; });
text = text.replace(ADD, m => m.split("+").reduce((s, x) => s + num1(x), 0)); if (!amount(text) && !/\d/.test(text)) text = digits(text);
text = commas(text, own, how);
const T = num(today), when = t => { const m = WHEN.exec(t); if (!m) return [t.trim(), ""]; const w = m[2].toLowerCase(), i = WEEK.findIndex(a => a.some(x => w.endsWith(x))); return [(t.slice(0, m.index) + " " + t.slice(m.index + m[0].length)).replace(/\s+/g, " ").trim(), iso(w === "вчера" ? T - 1 : w === "позавчера" ? T - 2 : i < 0 ? T : T - (T + 4 - i + 7) % 7)]; };
const [rest, all] = /^\s*(позавчера|вчера|сегодня|во?\s)/i.test(text) ? when(text) : [text, ""], out = []; let buf = "";
for (const x of rest.split(/,(?!\d)|;|\n/).map(x => (/\d/.test(x) ? x : priced(x, own)))) { buf = buf ? `${buf}, ${x.trim()}` : x.trim(); if (amount(when(buf)[0]) || foreign(buf)) { out.push(buf); buf = ""; } }
if (buf) out.length ? (out[out.length - 1] += `, ${buf}`) : out.push(buf);
if (!out.length) return [{ text: priced(text.trim(), own), d: day }];
return out.map(t => { let [w, d] = when(t), till = null; if (!w) return { text: t, d: all || day }; if (DEBT.includes(category(w, own))) [w, till] = due(w, T); w = priced(w, own); return { text: w, d: d || all || day, ...(till && { due: till }) }; });
}
const known = new Map(), dates = new Map(); let ownWords = "";
function entries(S) {
const w = JSON.stringify((S.words || []).map(o => [o.w, o.cat, o.what, o.tag])); if (w !== ownWords || known.size > 30000) { known.clear(); ownWords = w; }
return S.rec.map(r => {
const k = r.text + "\u0001" + (r.cat || ""); let p = known.get(k); if (!p) { const { h, sum, cat, type } = readEntry(r, S.words), o = wordOf(r.text, S.words) || {}; known.set(k, p = { h, sum, cat, type, term: type === "Расход" ? span(h) : 0, what: o.what || "", tag: o.tag || "" }); }
let d = dates.get(r.d); if (!d) { const n = num(r.d), [y, m] = ymd(n); dates.set(r.d, d = { n, mk: y * 100 + m }); } return { ...r, ...d, ...p };
});
}
const NAMES = "Александр Саша Саня Шура Алексей Лёша Алёна Лена Елена Алина Алиса Алла Анастасия Настя Анатолий Толя Андрей Анна Аня Антон Арина Аркадий Артём Артур Борис Боря Вадим Валентин Валентина Валера Валерий Валя Варя Василий Вася Вера Вероника Вика Виктор Виктория Виталий Виталик Витя Влад Владимир Владислав Вова Володя Галина Галя Гена Геннадий Георгий Герман Глеб Гоша Григорий Гриша Даниил Данил Даня Дарья Даша Денис Диана Дима Дмитрий Ева Евгений Евгения Егор Екатерина Катя Женя Жанна Захар Зина Зоя Иван Ваня Игорь Илья Инна Ира Ирина Карина Кирилл Кира Коля Николай Костя Константин Кристина Ксения Ксюша Лариса Лев Лиза Елизавета Лида Лидия Лилия Люба Люда Людмила Макс Максим Марина Мария Маша Матвей Милана Михаил Миша Надежда Надя Наталья Наташа Никита Нина Оксана Олег Олеся Ольга Оля Павел Паша Полина Пётр Петя Рая Римма Роберт Рома Роман Руслан Рустам Света Светлана Семён Серёга Сергей Серёжа Слава Снежана Соня София Софья Станислав Стас Степан Тамара Таня Татьяна Тёма Тимур Тимофей Ульяна Фёдор Федя Филипп Эдик Элина Эля Эмма Юлия Юля Юра Юрий Яна Ярослав мама папа брат сестра друг подруга бабушка дедушка дядя тётя сосед соседка сын дочка муж жена коллега начальник тёща свекровь".split(" ");
const stem = w => { const s = norm(w); return s.length > 2 && /[аяоеиыуюьй]$/.test(s) ? s.slice(0, -1) : s; }, STEMS = new Map([["павл", "Павел"], ["льв", "Лев"], ["дочер", "Дочка"], ["отц", "Папа"], ["отец", "Папа"]]); for (const n of [...NAMES].reverse()) STEMS.set(stem(n), n[0].toUpperCase() + n.slice(1));
const KIN = /^(дяд|тет|сосед|друг|подруг|брат|сестр|коллег)/, NOTNAME = new Set("дал дала дали в долг долга взаймы одолжил одолжила одолжили взял взяла взяли занял заняла заняли у мне меня я мы нам вернул вернула вернули отдал отдала отдали погасил погасила закрыл закрыла на за от из рублей рубля рубль руб р тыс тысяч тысячи млн к и еще часть часть. остаток весь всю раньше до с по для сегодня вчера числа марта мая".split(" "));
export function person(text) { const w = norm(text).replace(/[.,;:!?+()«»"]/g, " ").split(/\s+/).filter(x => x && !/\d/.test(x) && !NOTNAME.has(x)), x = KIN.test(w[0] || "") && w[1] && STEMS.has(stem(w[1])) ? w[1] : w[0]; return x || ""; }
export const about = (h, name) => { const n = norm(name).split(" ")[0]; if (!n) return false; const t = ` ${h.replace(/[.,:;]/g, " ")} `, s = stem(n); if (s === n) return t.includes(" " + n); for (let i = t.indexOf(" " + s); i >= 0; i = t.indexOf(" " + s, i + 1)) if (t[i + s.length + 2] === " ") return true; return false; };
export const called = w => { const k = stem(w); if (STEMS.has(k)) return STEMS.get(k); const x = /[уe]$/.test(w) ? k : w.endsWith("ю") ? k + (/[аеиоуы]$/.test(k) ? "й" : "ь") : w.endsWith("е") || w.endsWith("ы") ? k + "а" : w; return x[0].toUpperCase() + x.slice(1); };
function people(S, E, T, PAY) {
const L = (S.debts || []).map(p => ({ ...p, was: N(p.was), given: 0, got: 0, took: 0, paid: 0, list: [] })), F = { "Дал": "given", "Вернули": "got", "Взял": "took", "Отдал": "paid" };
for (const e of E) { const f = F[e.type]; if (!f || e.n > T) continue; const w = person(e.text); let p = L.find(p => p.name !== NOBODY && about(e.h, p.name)); if (!p) { const name = w ? called(w) : NOBODY; p = L.find(q => q.name === name); if (!p) L.push(p = { name, auto: true, was: 0, given: 0, got: 0, took: 0, paid: 0, list: [] }); } p[f] += e.sum; p.list.push(e); }
for (const p of L) {
p.net = Math.round((p.was + p.given - p.got - p.took + p.paid) * 100) / 100; const side = p.net > 0 ? "Дал" : "Взял"; if (!p.due) p.due = p.net ? p.list.filter(e => e.due && e.type === side).at(-1)?.due || null : null;
const n = p.due && p.net ? num(p.due) : null; p.when = n; p.late = n !== null && n < T; p.owed = p.net < 0 && n !== null && n < PAY ? -p.net : 0;
p.label = !p.net ? "Рассчитались" : p.net < 0 && !p.took && p.was >= 0 ? "Вернул больше, чем брал" : p.net > 0 && !p.given && p.was <= 0 ? "Ты вернул больше, чем брал" : n === null ? "Без срока" : p.late ? `Срок был ${dayName(n)}` : n === T ? "Сегодня" : n - T < 31 ? `Через ${days(n - T)}` : `До ${dayName(n)}`;
}
return L;
}
export const isName = w => STEMS.has(stem(w));
export const NOBODY = "Без имени";
const SUBS = [["музыка", /музык|spotify|спотиф|deezer|(^| )звук( |$)/], ["кино", /(^| )(кино|иви|ivi|окко|okko|wink|винк|kion|кион|premier|премьер|netflix|нетфликс)(?!театр)|(^| )(старт|start)( |$)|кинопоиск|амедиатек|сериал/], ["фитнес", /фитнес|спортзал|тренаж|бассейн|(^| )(йога|зал)$|абонемент/], ["облако", /облак|icloud|айклауд|google one|dropbox/], ["книги", /литрес|букмейт|storytel|аудиокниг|(^| )(книги|строки)( |$)/], ["игры", /playstation|(^| )ps plus|xbox|game pass|nintendo/], ["VPN", /vpn|впн/], ["нейросеть", /chatgpt|чат ?gpt|нейросет|midjourney/]];
export const subKind = p => { const n = norm(p.name); return SUBS.find(([, re]) => re.test(n))?.[0] || (p.sub || category(p.name) === "Подписки" ? "другое" : ""); };
export function subs(pays) {
const L = pays.filter(p => p.name && p.sum).map(p => ({ ...p, kind: subKind(p) })).filter(p => p.kind), n = new Map(); for (const p of L) n.set(p.kind, (n.get(p.kind) || 0) + 1);
for (const p of L) p.twin = p.kind !== "другое" && n.get(p.kind) > 1; const twins = [...n].filter(([k, c]) => k !== "другое" && c > 1), at = new Map([...n.keys()].map((k, i) => [k, i])), year = sum(L.map(p => (p.month ? p.sum : p.sum * 12)));
return { list: L.sort((a, b) => b.twin - a.twin || at.get(a.kind) - at.get(b.kind)), month: Math.round(year / 12), year, twins, extra: twins.length ? sum(twins.map(([k]) => { const q = L.filter(p => p.kind === k).map(p => (p.month ? p.sum / 12 : p.sum)); return sum(q) - Math.max(...q); })) : 0 };
}
export const PAYDAYS = ["pd", "av", "pdb", "avb"], WAIT = 7;
export const EMPTY = () => ({ set: { names: [] }, rec: [], pay: [], goals: [], lim: {}, cats: [], words: [], todo: [], hab: [], debts: [] });
export const dow = n => (n + 4) % 7 || 7;
export const byDates = s => !s.job || s.job === "mon" || s.job === "day" && s.out === "mon", byWeek = s => !!s.wday && (s.job === "week" || s.job === "day" && s.out === "week");
export function worksOn(s, n) {
if (s.job !== "day") return false; const c = /^(\d+)\/(\d+)$/.exec(s.cyc || ""); if (c && s.cycd) { const a = +c[1], L = a + +c[2]; return ((n - num(s.cycd)) % L + L) % L < a; } return (s.wd || "").includes(dow(n));
}
const shiftsOf = (S, E) => [...E.filter(e => e.sm).map(e => ({ id: e.id, n: e.n, sum: e.sum, now: true })), ...(S.shifts || []).filter(r => !r.st).map(r => ({ id: r.id, n: num(r.d), sum: N(r.sum), now: false }))].sort((a, b) => a.n - b.n);
const marksOf = S => new Map((S.shifts || []).filter(r => r.st).map(r => [num(r.d), r]));
export function monthly(s) { if (!(s.rate > 0)) return null; const c = /^(\d+)\/(\d+)$/.exec(s.cyc || ""), k = s.job === "week" ? 52 / 12 : s.job !== "day" ? 0 : c ? 365 / 12 * c[1] / (+c[1] + +c[2]) : (s.wd || "").length * 52 / 12; return k ? Math.round(s.rate * k / 100) * 100 : null; }
export function compute(S, todayStr) {
const T = num(todayStr), [Y, M, D] = ymd(T), DIM = dim(Y, M), set = S.set || {};
const START = set.start ? num(set.start) : T, ready = typeof set.bal === "number";
const mk = (y, m) => { const [a, b] = ymd(date(y, m, 1)); return a * 100 + b; };
const E = entries(S), tot = new Map(), at = (k, v) => tot.set(k, (tot.get(k) || 0) + v);
for (const e of E) if (e.type) { at(e.type + e.mk, e.sum); if (e.type === "Расход") at(e.cat + "|" + e.mk, e.sum); }
const MKC = mk(Y, M), MKP = mk(Y, M - 1);
const pick = (f) => sum(E.filter(f).map(e => e.sum));
const by = (t, k) => tot.get(t + k) || 0, inCat = (c, k) => tot.get(c + "|" + k) || 0;
const on = (x, i) => { const [y, m] = ymd(date(Y, M + i, 1)); return date(y, m, Math.min(x, dim(y, m))); }, slots = PAYDAYS.filter((_, i) => i > 1 || byDates(set)).map(k => set[k]).filter(Boolean).map(x => { const p = on(x, 0) <= T, was = on(x, p ? 0 : -1); return { was, next: on(x, p ? 1 : 0), after: on(x, p ? 2 : 1), pre: 5, lim: WAIT }; });
if (byWeek(set)) { const was = T - (dow(T) - set.wday + 7) % 7; slots.push({ was, next: was + 7, after: was + 14, pre: 2, lim: 3 }); }
const bigIn = set.inc ? set.inc / 4 : 5000, wage = e => !e.sm && (e.type === "Доход" && (e.cat === "Зарплата" || /пенси|стипенди|пособи/.test(e.h)) || (e.type === "Доход" || e.type === "Плюс") && e.sum >= bigIn);
const came = (p, pre = 5) => { const lo = Math.max(p - pre, ...slots.flatMap(s => [s.was, s.next]).filter(d => d < p).map(d => d + 1)); return E.some(e => e.n >= lo && e.n <= T && wage(e)); };
const end = set.term === "d" && set.till && num(set.till) >= T ? num(set.till) : null, pay = slots.length > 0 && set.term !== "m" && end === null, late = ready && pay ? slots.filter(s => s.was > START && T - s.was <= s.lim && !came(s.was, s.pre)).map(s => s.was) : [], wait = late.length ? Math.max(...late) : null;
const pds = [...slots.map(s => (s.next - T <= s.pre && came(s.next, s.pre) ? s.after : s.next)), ...(wait === null ? [] : [T + 3])];
const PAY = pay ? Math.min(...pds) : end !== null ? end + 1 : date(Y, M + 1, 1), DAYS = PAY - T;
const upto = pay ? "до зарплаты" : end === null ? `до конца ${MONTHS_OF[M - 1]}` : `до ${dayName(end)}`, past = set.term === "d" && end === null && set.till ? num(set.till) : null;
const asof = t => N(set.bal) + E.reduce((s, e) => (e.n <= t && e.type ? s + SIGN[e.type] * e.sum : s), 0), balance = asof(T);
const pays = S.pay.map(p => ({ ...p })).filter(p => p.name && p.sum && p.day);
const back = [0, 1, 2, 3].map(i => { const [y, m] = ymd(date(Y, M - i, 1)); return { y, m, s: date(y, m, 1), k: y * 100 + m }; });
for (const p of pays) {
p.key = keyOf(p.name, p.word); const here = !p.month || p.month === M, since = Math.max(START, p.since ? num(p.since) : 0), end = p.till ? num(p.till) : Infinity, hits = E.filter(e => e.type === "Расход" && e.h.includes(p.key) && e.sum <= p.sum * 13), whole = hits.filter(e => e.sum >= p.sum * .7);
const c = back.map(b => { const x = sum(hits.filter(e => e.mk === b.k && e.sum < p.sum * .7).map(e => e.sum)) / p.sum; return whole.filter(e => e.mk === b.k).length + (x >= .95 ? 1 : x); }), ahead = (d, a, z) => whole.some(e => e.n >= Math.max(d - 15, a) && e.n <= z);
p.now = date(Y, M, Math.min(p.day, DIM)); p.fact = sum(hits.filter(e => e.mk === back[0].k).map(e => e.sum)); let old = 0, more = 0; p.miss = [];
for (let i = 3; i > 0; i--) { const b = back[i], d = date(b.y, b.m, Math.min(p.day, dim(b.y, b.m))); if ((!p.month || p.month === b.m) && d >= since && d <= end && (p.since || whole.some(e => e.n < b.s) || i === 1 && START >= b.s)) { old++; p.miss.push(d); } more = c[i] - old; old = Math.max(0, -more); }
const due = here && p.now >= since && p.now <= end ? 1 : 0, early = due && more >= 1 && ahead(p.now, back[1].s, back[0].s - 1) ? 1 : 0, rest = Math.max(0, old + due - early - c[0]), over = c[0] - (old + due - early); p.old = Math.max(0, old - c[0]); p.miss = p.old ? p.miss.slice(-Math.ceil(p.old)) : [];
p.paid = (c[0] > 0 || early > 0) && !rest; p.wait = rest > p.old; p.rest = rest - p.old;
const nx = date(Y, M + 1, Math.min(p.day, dim(Y, M + 1))), nextHere = !p.month || p.month === ymd(nx)[1], fore = nextHere && over >= 1 && ahead(nx, back[0].s, T);
p.owed = p.sum * (p.old + (p.wait && p.now < PAY ? p.rest : 0) + (nextHere && nx >= since && nx <= end && nx < PAY && !fore ? 1 : 0));
const from = Math.max(since, fore ? nx + 1 : date(Y, M + 1, 1)); let go = p.wait ? p.now : null; for (let i = 0; go === null && i < 40; i++) { const [y, m] = ymd(date(Y, M + i, 1)), d = date(y, m, Math.min(p.day, dim(y, m))); if ((!p.month || p.month === m) && d >= from) go = d; }
p.done = !p.old && !p.wait && (go === null || go > end); p.next = p.old ? p.miss.at(-1) : p.done ? null : go; p.part = p.old ? p.old % 1 > 0 : p.wait && p.rest < 1;
p.state = p.old ? "late" : p.paid && here ? "paid" : p.done ? "done" : !p.wait ? "later" : p.now < T ? "late" : p.now === T ? "today" : "soon";
p.label = p.part ? `Осталось ${rub(p.sum * (p.old || p.rest))}` : p.old ? (p.old === 1 ? `Не оплачен за ${MONTHS[ymd(p.miss[0])[1] - 1]}` : `Не оплачен ${plural(p.old, "месяц", "месяца", "месяцев")}`) : { paid: "Оплачено", done: "Закончился", later: dayName(p.next), late: "Просрочено", today: "Сегодня", soon: `Через ${days(p.now - T)}` }[p.state];
}
const keys = pays.filter(p => p.key).map(p => [p.key, p.sum * 13]);
for (const e of E) e.must = e.type !== "" && keys.some(([k, top]) => e.sum <= top && e.h.includes(k));
const goals = S.goals.filter(g => g.name).map(g => ({ ...g, key: keyOf(g.name, g.word) }));
const saved = (f) => pick(e => e.type === "Отложено" && f(e)) - pick(e => e.type === "Возврат" && f(e));
goals.forEach((g, i) => {
const mine = i ? e => e.h.includes(g.key) : null, inM = e => e.mk === MKC, others = goals.slice(1);
const all = i ? saved(mine) : saved(() => true) - sum(others.map(o => saved(e => e.h.includes(o.key))));
const put = f => pick(e => e.type === "Отложено" && inM(e) && !e.h.includes("сверх") && f(e)), mon = i ? put(mine) : put(() => true) - sum(others.map(o => put(e => e.h.includes(o.key))));
g.have = N(g.was) + all; g.month = mon;
g.left = g.need ? Math.max(0, g.need - g.have) : null;
g.part = g.need ? Math.max(0, g.have / g.need) : null;
g.hold = g.per ? Math.min(Math.max(0, g.per - mon), g.left === null ? Infinity : g.left) : 0;
if (g.left === null) g.when = ""; else if (g.left === 0) g.when = "Готово!"; else if (!g.per) g.when = "Впиши, сколько в месяц";
else { const [y, m] = ymd(date(Y, M + Math.ceil(g.left / g.per), 1)); g.when = `${MONTHS[m - 1]} ${y}`; }
});
const debts = people(S, E, T, PAY), owed = sum(pays.map(p => p.owed)) + sum(debts.map(p => p.owed)), hold = sum(goals.map(g => g.hold));
const life = E.filter(e => e.type === "Расход" && !e.must && e.n <= T), now = life.filter(e => e.n === T), cover = pick(e => e.type === "Возврат" && e.n === T), norm0 = (balance - cover + sum(now.map(e => e.sum)) - owed - hold) / DAYS, big = DAYS > 1 && (norm0 > 0 || cover) ? now.filter(e => !e.term && e.sum > norm0) : [];
const spans = life.filter(e => e.term > 1 && e.n + e.term > T).map(e => ({ e, a: e.sum / e.term, r: e.n + e.term - T })), spent = sum(now.filter(e => e.term < 2 && !big.includes(e)).map(e => e.sum)), free = balance + spent - owed - hold;
const share = sum(spans.map(s => s.a)), base = (free + sum(spans.map(s => s.a * Math.min(s.r, DAYS)))) / DAYS, per = Math.max(0, base - share, free / DAYS / 2), took = share ? Math.min(1, (base - per) / share) : 1, left = per - spent;
const soon = spans.filter(s => s.r > 1), DN = wait !== null && DAYS === 3 ? 3 : DAYS - 1, tomorrow = DN ? Math.max(0, (free - spent + sum(soon.map(s => s.a * Math.min(s.r - 1, DN)))) / DN - sum(soon.map(s => s.a)), (free - spent) / DN / 2) : 0;
const whole = took > .99, cutUp = [...big.filter(e => e.sum > cover).map(e => ({ e, n: DAYS, a: e.sum / DAYS, till: T + DAYS - 1, whole: true })), ...spans.map(({ e, a }) => ({ e, n: whole ? e.term : DAYS, a: a * took, till: whole ? e.n + e.term - 1 : T + DAYS - 1, whole }))].sort((a, b) => b.e.sum - a.e.sum);
const cutNote = cutUp.length && per > 0 ? `${cutUp.length > 1 ? `Крупных трат ${cutUp.length}, вместе ${rub(sum(cutUp.map(x => x.e.sum)))}` : `Крупная трата ${rub(cutUp[0].e.sum)}`}: берём по ${rub(sum(cutUp.map(x => x.a)))} в день` : "";
const lack = Math.max(0, owed + hold - balance), status = !ready ? "new" : left <= 0 ? "red" : left < 0.3 * per ? "amber" : "green";
const note = { new: "заполни «Настройку»", green: `потрачено ${rub(spent)} из ${rub(r10(per))}`, amber: `почти всё: было ${rub(r10(per))}`,
red: lack ? `${upto} не хватает ${rub(lack)}` : per < 1 ? "всё расписано, на жизнь ничего не осталось" : DAYS > 1 ? `перебор, завтра по ${rub(r10(tomorrow))}` : pay ? "перебор, завтра зарплата" : "перебор, завтра новый срок" }[status];
const cats = [...EXP, ...(S.cats || [])].map(name => {
const f = k => inCat(name, k), limit = N(S.lim[name]), fact = f(MKC);
return { name, limit, fact, prev: f(MKP), left: limit ? limit - fact : null, part: limit ? fact / limit : null, over: limit ? fact / limit - D / DIM : -9 };
});
const limits = sum(cats.map(c => c.limit)), worst = cats.reduce((a, b) => (b.over > a.over ? b : a));
const rich = goals.reduce((a, g) => (g.have > (a?.have || 0) ? g : a), null), seenAt = Math.max(-1, ...E.filter(e => e.n <= T).map(e => e.n)), quiet = seenAt < 0 ? 0 : T - seenAt;
const tip = wait !== null ? `Деньги ждали ${dayName(wait)}. Пришли? Запиши «зарплата 60000». Пока держим запас на три дня вперёд.`
: ready && lack ? `${upto[0].toUpperCase() + upto.slice(1)} не хватает ${rub(lack)}. ${hold ? "Отложи на цели меньше: сотри «В месяц». " : ""}${rich ? `Можно взять из «${rich.name}», там ${rub(rich.have)}.` : hold ? "" : "Перенеси платёж, который может подождать."}`.trim()
: quiet >= 4 ? `Записей нет ${days(quiet)}. Посмотри остаток в банке и сравни с «На счетах».`
: !limits ? "Поставь лимиты, и тут появится, где деньги уходят быстрее плана." : worst.over <= 0.1 ? "Все категории идут по плану. Так держать!"
: `${worst.name}: ушло ${Math.round(100 * worst.part)}% лимита, а прошло ${Math.round(100 * D / DIM)}% месяца. ${worst.fact > worst.limit ? `Перебор ${rub(worst.fact - worst.limit)}.` : `Осталось ${rub(worst.limit - worst.fact)}.`}`;
const month = (y, m, to = 0) => { const k = mk(y, m), inn = to ? t => pick(e => e.type === t && e.mk === k && e.n <= to) : t => by(t, k); return { y, m, to, income: inn("Доход"), spent: inn("Расход"), saved: inn("Отложено") - inn("Возврат"),
cats: cats.map(c => [c.name, to ? pick(e => e.type === "Расход" && e.cat === c.name && e.mk === k && e.n <= to) : inCat(c.name, k)]).filter(c => c[1]).sort((a, b) => b[1] - a[1]) }; };
const yearOf = y => MONTHS.map((_, i) => month(y, i + 1)), year = yearOf(Y), first = E.length ? Math.min(...[...tot.keys()].map(k => +/(\d{4})\d\d$/.exec(k)?.[1] || Y)) : Y;
const all = shiftsOf(S, E), inM = all.filter(s => s.n >= date(Y, M, 1) && s.n <= T), onDay = n => all.filter(s => s.n === n), fix = marksOf(S), plan = n => (fix.has(n) ? fix.get(n).st === "plan" : worksOn(set, n)), paid = set.job === "day" && set.out !== "day" ? E.filter(e => wage(e) && e.n <= T) : [], rate = N(set.rate); let debt = 0;
for (const x of [...all.filter(s => !s.now && s.n <= T).map(s => ({ n: s.n, v: s.sum })), ...paid.map(e => ({ n: e.n, v: -e.sum }))].sort((a, b) => a.n - b.n || b.v - a.v)) debt = Math.max(0, debt + x.v);
const next = set.job === "day" ? Array.from({ length: Math.min(DAYS, 400) }, (_, i) => T + i).filter(n => plan(n) && !onDay(n).length) : [], ahead = next.length, shifts = { on: set.job === "day", now: set.out === "day", rate, all, onDay, plan, fix: n => fix.get(n), n: new Set(inM.map(s => s.n)).size, sum: sum(inM.map(s => s.sum)), debt, ahead, more: ahead * rate, per: set.out === "day" && ahead && rate ? per + ahead * rate / DAYS : 0 };
const who = (set.names || []).filter(Boolean).map(n => [n, pick(e => e.type === "Расход" && e.who === n && e.mk === MKC)]);
return { T, Y, M, D, DIM, ready, E, balance, PAY, DAYS, upto, bypay: pay, past, shifts, owed, hold, spent, free, per, left, tomorrow, status, note, wait, lack, quiet, cutUp, cutNote, norm: Math.max(0, norm0), show: Math.max(0, r10(left)),
pays, goals, debts, cats, limits, tip, year, yearOf, first, asof, monthOf: month, month: year[M - 1], who, START, hour: set.inc && set.hrs ? set.inc / set.hrs : 0,
daySpent: n => pick(e => e.type === "Расход" && e.n === n) };
}
export function recap(R, y, m) {
const done = date(y, m, dim(y, m)) < R.T, M = R.monthOf(y, m), [py, pm] = ymd(date(y, m - 1, 1)), P0 = R.monthOf(py, pm, done ? 0 : date(py, pm, Math.min(R.D, dim(py, pm)))), P =
R.START <= date(py, pm, 3) ? P0 : { ...P0, spent: 0, cats: [] },
a = Math.max(date(y, m, 1), Math.min(R.START, ...R.E.filter(e => e.mk === y * 100 + m).map(e => e.n))), z = Math.min(date(y, m, dim(y, m)), R.T), es = R.E.filter(e => e.mk === y * 100 + m && e.type === "Расход"), n = Math.max(1, z - a + 1);
const was = new Map(P.cats), diff = [...new Set([...M.cats, ...P.cats].map(c => c[0]))].map(c => [c, (new Map(M.cats).get(c) || 0) - (was.get(c) || 0)]).sort((a, b) => b[1] - a[1]), tags = new Map(); for (const e of es) if (e.tag) { const k = norm(e.tag), t = tags.get(k) || { tag: e.tag, sum: 0, n: 0 }; t.sum += e.sum; t.n++; tags.set(k, t); }
return { ...M, prev: P, days: n, per: M.spent / n, quiet: n - new Set(es.filter(e => e.n >= a && e.n <= z).map(e => e.n)).size, count: es.length, big: es.filter(e => !e.must).reduce((x, e) => (!x || e.sum > x.sum ? e : x), null), up: P.spent && diff[0]?.[1] > 0 ? diff[0] : null, down: P.spent && diff.at(-1)?.[1] < 0 ? diff.at(-1) : null, tags: [...tags.values()].sort((a, b) => b.sum - a.sum), done };
}
export function plan(R, S, y, m) {
const k = y * 100 + m, L = dim(y, m), cur = R.Y === y && R.M === m, E = R.E.filter(e => e.mk === k && e.type), fact = (t, f = () => true) => sum(E.filter(e => e.type === t && f(e)).map(e => e.sum)), set = S.set || {}, days = PAYDAYS.map(d => set[d]).filter(Boolean);
const income = fact("Доход"), spent = fact("Расход"), net = f => fact("Отложено", f) - fact("Возврат", f), saved = net(), must = fact("Расход", e => e.must), life = spent - must;
const pays = R.pays.map(p => { const d = date(y, m, Math.min(p.day, L)), paid = fact("Расход", e => e.h.includes(p.key) && e.sum <= p.sum * 13), due = (!p.month || p.month === m) && d >= Math.max(R.START, p.since ? num(p.since) : 0) && d <= (p.till ? num(p.till) : Infinity); return { id: p.id, name: p.name, day: Math.min(p.day, L), need: due ? p.sum : 0, paid, ok: cur ? p.paid : paid >= .95 * p.sum }; }).filter(p => p.need || p.paid).sort((a, b) => a.day - b.day);
const cats = R.cats.map(c => { const x = fact("Расход", e => e.cat === c.name && !e.must), all = fact("Расход", e => e.cat === c.name); return { name: c.name, limit: c.limit, plan: c.limit ? Math.max(0, c.limit - all + x) : 0, fact: x }; }).filter(c => c.limit || c.fact);
const others = R.goals.slice(1).map(g => net(e => e.h.includes(g.key))), goals = R.goals.map((g, i) => ({ id: g.id, name: g.name, plan: g.per || 0, fact: i ? others[i - 1] : saved - sum(others), have: g.have }));
const P = { income: set.inc || 0, must: sum(pays.map(p => p.need)), life: sum(cats.map(c => c.plan)), saved: sum(goals.map(g => g.plan)) };
return { y, m, cur, days, income, spent, saved, must, life, left: income - spent - saved, plan: { ...P, left: P.income - P.must - P.life - P.saved }, pays, cats, goals, from: INC.map(n => [n, fact("Доход", e => e.cat === n)]), debts: { gave: fact("Дал"), got: fact("Вернули"), took: fact("Взял"), paid: fact("Отдал") } };
}
export function wish(R, price) {
if (!R.ready || !(price > 0)) return { verdict: "", title: "Впиши цену", lines: [] };
const over = R.spent > R.per, n = over ? Math.max(1, R.DAYS - 1) : R.DAYS, rest = (over ? R.tomorrow : R.per) * n, now = Math.max(0, rest / n), after = Math.max(0, (rest - price) / n), v = R.per > 0 && after >= 0.6 * R.per ? "green" : R.per > 0 && after >= 0.3 * R.per ? "amber" : "red";
const g = R.goals.filter(x => x.per).reduce((a, b) => (!a || b.per > a.per ? b : a), null), lines = [];
if (r10(now) < 10) lines.push(`свободных денег ${R.upto || "до зарплаты"} нет`); else lines.push(`останется ${rub(r10(after))} в день вместо ${rub(r10(now))}`);
if (R.hour) lines.push(`${Math.round(price / R.hour)} ч работы`);
if (g) lines.push(`или «${g.name}» позже на ${days(Math.round(price / g.per * 30))}`);
return { verdict: v, title: { green: "Можно", amber: "Впритык", red: "Подожди" }[v], after, lines };
}
export function streak(done, T) {
let n = done.has(T) ? T : T - 1, k = 0;
while (done.has(n)) { k++; n--; }
return k;
}
