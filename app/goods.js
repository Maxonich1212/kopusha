import { category, norm, EXP, iso, num } from "./core.js";
const [FOOD, CAFE, CAR, , HOME, HEALTH, BEAUTY, WEAR, KIDS, PETS, FUN, , GIFT, STUDY, , , ETC] = EXP;
export function parseQr(text) {
const s = String(text || "").trim().replace(/^[^?]*\?(?=.*fn=)/, ""), q = new URLSearchParams(s), t = /^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/.exec(q.get("t") || ""), sum = Number((q.get("s") || "").replace(",", ".")), fn = q.get("fn") || "", i = q.get("i") || "", fp = q.get("fp") || "", n = +(q.get("n") || 1);
if (!t || !(sum > 0) || sum > 1e8 || !/^\d{10,20}$/.test(fn) || !/^\d{1,10}$/.test(i) || !/^\d{1,12}$/.test(fp) || n < 1 || n > 4) return null;
const d = `${t[1]}-${t[2]}-${t[3]}`; if (iso(num(d)) !== d) return null;
return { id: `q${fn}-${i}-${fp}`, d, time: `${t[4]}:${t[5]}`, sum: Math.round(sum * 100) / 100, n, qr: `t=${q.get("t")}&s=${q.get("s")}&fn=${fn}&i=${i}&fp=${fp}&n=${n}` };
}
const SHOPS = [[/пят[её]рочк|агроторг|pyat[ei]roch/, "Пятёрочка", FOOD], [/магнит|тандер|magnit/, "Магнит", FOOD], [/перекр[её]ст|perekr[ie]?[eo]st/, "Перекрёсток", FOOD], [/вкусвилл|vkus ?vill/, "ВкусВилл", FOOD], [/дикси|dixy|diksi/, "Дикси", FOOD], [/ашан|auchan|атак\b/, "Ашан", FOOD], [/(^|[^а-я])лента|lenta/, "Лента", FOOD], [/о.?кей\b|okey\b|okmarket/, "О’Кей", FOOD], [/верный|verny/, "Верный", FOOD], [/светофор|svetofor/, "Светофор", FOOD], [/чижик|chizhik/, "Чижик", FOOD], [/азбука вкуса|azbuka/, "Азбука вкуса", FOOD], [/монетк|элемент-трейд|monetka/, "Монетка", FOOD], [/красное ?(и|&|\+)? ?белое|альфа-м|krasnoe|kb\b/, "Красное и Белое", FOOD], [/бристоль|bristol/, "Бристоль", FOOD], [/самокат|умный ритейл|samokat/, "Самокат", FOOD], [/яндекс.?лавка|lavka/, "Лавка", FOOD], [/купер|kuper|сбермаркет/, "Купер", FOOD],
[/вкусно ?(—|-|и|&)? ?(и )?точка|vkusno/, "Вкусно и точка", CAFE], [/бургер ?кинг|burger ?king/, "Бургер Кинг", CAFE], [/ростикс|rostic|\bkfc/, "Ростикс", CAFE], [/додо|dodo/, "Додо Пицца", CAFE], [/яндекс.?еда|yandex.?eda/, "Яндекс Еда", CAFE], [/шоколадниц|shokoladn/, "Шоколадница", CAFE], [/теремок|teremok/, "Теремок", CAFE], [/кофе|coffee|kofe|cofix|кафе|cafe|ресторан|restaur|столов|пекарн|bakery|пицц|pizza|суши|sushi|шаурм|shaurm|шаверм/, "", CAFE],
[/горздрав|gorzdrav/, "Горздрав", HEALTH], [/36,6|36\.6|366/, "Аптека 36,6", HEALTH], [/ригла|rigla/, "Ригла", HEALTH], [/апрель|aprel/, "Аптека Апрель", HEALTH], [/аптек|apteka|pharm|фарм/, "Аптека", HEALTH], [/оптик|optika|клиник|clinic|стоматол|инвитро|invitro|гемотест/, "", HEALTH],
[/лукойл|lukoil/, "Лукойл", CAR], [/газпром.?нефть|gazpromneft|gpn/, "Газпромнефть", CAR], [/роснефт|rosneft/, "Роснефть", CAR], [/татнефт|tatneft/, "Татнефть", CAR], [/яндекс.?(такси|go)|yandex.?(taxi|go)|ya.?taxi/, "Такси", CAR], [/метрополитен|mosmetro|мосметро|mos.?transport|мостранс|тройка|метро москв|автобус|трамва/, "Проезд", CAR], [/\bазс|азс\b|\bazs/, "Заправка", CAR], [/ситидрайв|делимобиль|citydrive|delimobil/, "Каршеринг", CAR],
[/fix.?price|бэст прайс|фикс.?прайс/, "Fix Price", HOME], [/лемана|леруа|leroy|lemana/, "Лемана ПРО", HOME], [/wildberries|вайлдберриз|\bwb\b|рвб/, "Wildberries", HOME], [/ozon|озон|интернет решения/, "Ozon", HOME], [/яндекс.?маркет|yandex.?market|ya.?market/, "Яндекс Маркет", HOME], [/мегамаркет|megamarket/, "Мегамаркет", HOME], [/dns\b|днс\b/, "ДНС", HOME], [/м\.?видео|m\.?video|mvideo/, "М.Видео", HOME], [/hoff|хофф/, "Hoff", HOME], [/галамарт|galamart/, "Галамарт", HOME], [/улыбка радуги|ulybka/, "Улыбка радуги", HOME],
[/золотое яблоко|gold.?apple/, "Золотое Яблоко", BEAUTY], [/л.?этуаль|letual|летуаль/, "Л’Этуаль", BEAUTY], [/подружка|podruzhka/, "Подружка", BEAUTY], [/рив гош|rivegauche/, "Рив Гош", BEAUTY], [/салон красоты|парикмах|barber|барбер/, "", BEAUTY], [/детский мир|detsk|корабли?к\b/, "Детский мир", KIDS], [/спортмастер|sportmaster/, "Спортмастер", WEAR], [/lamoda|ламода/, "Lamoda", WEAR], [/gloria|глория/, "Gloria Jeans", WEAR], [/четыре лапы|4 ?lapy|бетховен|ветаптек|зоо|zoo/, "Зоомагазин", PETS], [/кинотеатр|синема|cinema|\bкино/, "Кино", FUN], [/цвет(ы|очн)|flowers|cvety/, "Цветы", GIFT], [/читай.?город|chitai|лабиринт/, "Книги", FUN]];
export function shopOf(...names) {
const all = names.filter(Boolean).map(String), low = all.map(x => x.toLowerCase()).join(" "); const hit = SHOPS.find(([re]) => re.test(low));
if (hit?.[1]) return { name: hit[1], cat: hit[2], sure: true };
const raw = all[0] || "", q = /[«"]([^«»"]{2,40})[»"]/.exec(raw)?.[1], bare = (q || raw.replace(/общество с ограниченной ответственностью|акционерное общество|индивидуальный предприниматель/gi, "").replace(/(^|\s)(ооо|оао|зао|пао|ао|ип)(?=\s|$)/gi, " ")).replace(/["«»+]/g, " ").replace(/\s+/g, " ").trim().slice(0, 32).trim();
return { name: bare && bare === bare.toUpperCase() && /[А-ЯA-Z]{4}/.test(bare) ? bare.toLowerCase().replace(/(^|[\s-])(\S)/g, (m, a, b) => a + b.toUpperCase()) : bare, cat: hit ? hit[2] : "" };
}
const T = (c, s) => s.split(" ").map(w => [w.replace(/_/g, " "), c]);
const RULES = [...T(FOOD, "крем-сыр крем_сыр крем-суп крем_суп сырок паста_шок паста_орех паста_томат томатная_паста молоко_сгущ сок_дет хот-дог печенье_дет хлебц корм_крев картофель_для бумажн_стакан"), ...T(HOME, "соль_для_пос соль_для_пмм соль_д/пмм соль_д/пос бумага_для_вып бумага_д/вып бумага_туал туалетная_бум туал.бум мыло_хоз свеч губк пакет_май пакет-май пакет_для_мус пакеты_для_мус мешк мешок_ пакет"),
...T(BEAUTY, "вода_туал туалетная_вода паста_зуб зубная_ зубн щетка_зуб щётка_зуб молочко_для_т молочко_д/т крем_для крем_д/ гель_для_душ гель_д/душ гель-душ гель_для_бр ср-во_д/сн вода_миц мицелл"), ...T(CAR, "бензин аи-92 аи-95 аи-98 аи-100 аи92 аи95 дт_ дизель топливо масло_мот масло_моторн омыват_ омывающая незамерз стеклоомыв антифриз"),
...T(PETS, "корм_д/к корм_для_к корм_д/с корм_для_с корм_для_ж корм_сух корм_вл корм whiskas вискас felix феликс kitekat китекат pedigree педигри purina пурина sheba шеба gourmet perfect_fit проплан наполнит лакомство_для лоток ошейник поводок"), ...T(KIDS, "подгуз трусики-подг pampers памперс huggies хаггис пюре_дет смесь_мол смесь_сух смесь_дет каша_дет салфетки_дет агуша фрутоняня фруто_няня игрушк кукл машинка конструктор lego лего раскраск погремуш пустышк соска детск"),
...T(HEALTH, "таблет капсул сироп_от спрей_наз капли_ пластыр бинт термометр маска_мед витамин презерв тест_на нурофен парацетам ибупроф цитрамон анальгин активир_уголь уголь_акт антисепт перекись йод линзы"),
...T(BEAUTY, "шампун бальзам_ бальзам-оп кондиционер_для_вол дезодор антиперсп мыло_жид мыло_туал мыло гель_ бритв станок кассеты_для_бр лосьон тушь помада лак_для маска_для_вол маска_для_лиц прокладк тампон ватн ватные краска_для_вол духи парфюм пена_для_вани пена_для_бр крем"),
...T(HOME, "порошок стир.порош стир_порош стиральн гель_для_ст капсулы_для_ст кондиционер_для_бел кондиционер_д/б отбелив пятновывод ср-во средство чист.ср чистящ моющ fairy фейри domestos доместос освежит салфетк полотенц_бум бумажн полотенц платк_нос платочк фольга пленка_пищ плёнка_пищ батарейк лампа лампочк посуд тарелк кружка_ стакан сковород кастрюл контейнер форма_для вешалк коврик швабр тряпк перчатк скотч клей зажигалк спичк гвозд саморез удлинит кабель зарядн наушник чехол носки_ подушк одеял постельн"),
...T(WEAR, "футболк носки колготк трусы майка_ штаны джинс куртк шапк шарф кроссовк тапк тапочк сланцы рубашк платье свитер"), ...T(GIFT, "открытк букет роза_ розы_ тюльпан хризант подарочн пакет_подар"), ...T(STUDY, "тетрад ручка_ карандаш фломастер дневник ластик линейка обложк пластилин альбом_для"), ...T(FUN, "журнал книга билет настольная_игр"), ...T(ETC, "сигарет стики табак комисси лотере")];
const CODE = /^[\s\d*#№:;.,()\-/]+(?=\D)/;
export function goodsCat(name, shop = "", own = new Map(), words = []) {
const n = norm(name).replace(CODE, ""), key = goodKey(name); if (own.get(key)) return own.get(key);
const mine = words.length ? category(n, words) : "", plain = category(n); if (mine && mine !== plain && EXP.concat(words.map(w => w.cat)).includes(mine)) return mine;
if (shop === CAFE) return CAFE; const h = ` ${n}`, rule = RULES.find(([w]) => h.includes(" " + w) || h.includes("." + w)); if (rule && !(shop === HEALTH && rule[1] === FOOD)) return rule[1];
if (shop === CAR) return plain === CAFE || plain === FOOD ? CAFE : CAR; if (shop && shop !== FOOD) return shop;
return !EXP.includes(plain) || plain === ETC || plain === CAFE || shop === FOOD ? shop || (plain === CAFE ? FOOD : plain === ETC ? FOOD : plain) : plain;
}
export const goodKey = name => norm(name).replace(CODE, "").replace(/\d+([.,]\d+)?\s*(%|кг|гр?|мл|л|шт|см|мм|м|рул|пак)?(?=[\s.,x×*/)]|$)/g, " ").replace(/[^a-zа-я ]+/g, " ").split(" ").filter(w => w.length > 2).slice(0, 3).join(" ");
export const calm = name => { const s = String(name).replace(CODE, "").replace(/\s+/g, " ").trim(), up = (s.match(/[А-ЯЁA-Z]/g) || []).length, low = (s.match(/[а-яёa-z]/g) || []).length, x = up > low ? s.toLowerCase().replace(/(^|[^a-z])([a-z])(?=[a-z]{2})/g, (m, a, b) => a + b.toUpperCase()) : s; return (x.charAt(0).toUpperCase() + x.slice(1)).slice(0, 80); };
const cent = x => Math.round(x * 100) / 100;
export function split(items, total) {
const by = new Map(); for (const [, s, c] of items) by.set(c, cent((by.get(c) || 0) + s)); const a = [...by].filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]); if (!a.length) return [];
const gap = cent(total - a.reduce((s, x) => s + x[1], 0)); a[0][1] = cent(a[0][1] + gap); return a[0][1] > 0 ? a : [[a[0][0], total]];
}
export function fromJson(o, deep = 0) {
if (!o || typeof o !== "object" || deep > 7) return []; if (Array.isArray(o)) return o.slice(0, 3000).flatMap(x => fromJson(x, deep + 1));
if (Array.isArray(o.items) && Number.isFinite(o.totalSum)) {
const when = typeof o.dateTime === "number" ? new Date(o.dateTime * (o.dateTime > 1e11 ? 1 : 1000)).toISOString() : String(o.dateTime || o.localDateTime || ""), m = /^(\d{4}-\d\d-\d\d)T(\d\d:\d\d)/.exec(when); if (!m || !(o.totalSum > 0)) return [];
const id = `q${o.fiscalDriveNumber}-${o.fiscalDocumentNumber}-${o.fiscalSign}`; if (!/^q\d+-\d+-\d+$/.test(id)) return [];
return [{ id, d: m[1], time: m[2], sum: o.totalSum / 100, n: o.operationType || 1, shop: String(o.retailPlace || ""), seller: String(o.user || ""), goods: o.items.filter(x => x && x.name && x.sum > 0).slice(0, 300).map(x => [String(x.name).slice(0, 200), x.sum / 100]) }];
}
return Object.values(o).flatMap(x => fromJson(x, deep + 1));
}
