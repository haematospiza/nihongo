// Ромадзи → хирагана, чтобы можно было печатать без японской раскладки.
window.romaji = (function () {
  const T = {
    a: "あ", i: "い", u: "う", e: "え", o: "お",
    ka: "か", ki: "き", ku: "く", ke: "け", ko: "こ", ga: "が", gi: "ぎ", gu: "ぐ", ge: "げ", go: "ご",
    sa: "さ", si: "し", shi: "し", su: "す", se: "せ", so: "そ", za: "ざ", zi: "じ", ji: "じ", zu: "ず", ze: "ぜ", zo: "ぞ",
    ta: "た", ti: "ち", chi: "ち", tu: "つ", tsu: "つ", te: "て", to: "と", da: "だ", di: "ぢ", du: "づ", de: "で", do: "ど",
    na: "な", ni: "に", nu: "ぬ", ne: "ね", no: "の",
    ha: "は", hi: "ひ", hu: "ふ", fu: "ふ", he: "へ", ho: "ほ", ba: "ば", bi: "び", bu: "ぶ", be: "べ", bo: "ぼ", pa: "ぱ", pi: "ぴ", pu: "ぷ", pe: "ぺ", po: "ぽ",
    ma: "ま", mi: "み", mu: "む", me: "め", mo: "も", ya: "や", yu: "ゆ", yo: "よ",
    ra: "ら", ri: "り", ru: "る", re: "れ", ro: "ろ", wa: "わ", wo: "を",
    kya: "きゃ", kyu: "きゅ", kyo: "きょ", gya: "ぎゃ", gyu: "ぎゅ", gyo: "ぎょ",
    sha: "しゃ", shu: "しゅ", sho: "しょ", sya: "しゃ", syu: "しゅ", syo: "しょ",
    ja: "じゃ", ju: "じゅ", jo: "じょ", jya: "じゃ", jyu: "じゅ", jyo: "じょ", zya: "じゃ", zyu: "じゅ", zyo: "じょ",
    cha: "ちゃ", chu: "ちゅ", cho: "ちょ", tya: "ちゃ", tyu: "ちゅ", tyo: "ちょ",
    nya: "にゃ", nyu: "にゅ", nyo: "にょ", hya: "ひゃ", hyu: "ひゅ", hyo: "ひょ", bya: "びゃ", byu: "びゅ", byo: "びょ",
    pya: "ぴゃ", pyu: "ぴゅ", pyo: "ぴょ", mya: "みゃ", myu: "みゅ", myo: "みょ", rya: "りゃ", ryu: "りゅ", ryo: "りょ",
    fa: "ふぁ", fi: "ふぃ", fe: "ふぇ", fo: "ふぉ", che: "ちぇ", she: "しぇ", je: "じぇ", we: "うぇ", thi: "てぃ", dhi: "でぃ"
  };
  const V = "aeiou";
  function toKana(s) {
    s = s.toLowerCase().replace(/\s+/g, "");
    let out = "", i = 0;
    while (i < s.length) {
      const c = s[i], n = s[i + 1];
      if (c === "-") { out += "ー"; i++; continue }
      if (c === "'") { i++; continue }
      if (c === "n" && (n === undefined || n === "'" || (!V.includes(n) && n !== "y"))) { out += "ん"; i += n === "'" ? 2 : 1; continue }
      if (s.startsWith("tch", i)) { out += "っ"; i++; continue } // matchi → まっち
      if (c === n && c !== "n" && !V.includes(c) && /[a-z]/.test(c)) { out += "っ"; i++; continue }
      let hit = false;
      for (const len of [3, 2, 1]) { const k = s.slice(i, i + len); if (T[k]) { out += T[k]; i += len; hit = true; break } }
      if (!hit) { out += c; i++ }
    }
    return out;
  }
  const hira = s => s.replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  // Сравнение: катакана = хирагана; для слов с ー долгие гласные можно писать как угодно
  const VOW = {a: "あかさたなはまやらわがざだばぱ", i: "いきしちにひみりぎじぢびぴ", u: "うくすつぬふむゆるぐずづぶぷ", e: "えけせてねへめれげぜでべぺ", o: "おこそとのほもよろをごぞどぼぽ"};
  const vowelOf = ch => { for (const v in VOW) if (VOW[v].includes(ch)) return v; return null };
  function collapse(s) {
    let out = "";
    for (const ch of s.replace(/ー/g, "")) {
      const prev = vowelOf(out.slice(-1)), me = {"あ": "a", "い": "i", "う": "u", "え": "e", "お": "o"}[ch];
      if (me && prev && (me === prev || (prev === "o" && me === "u") || (prev === "e" && me === "i"))) continue;
      out += ch;
    }
    return out;
  }
  function same(input, expected) {
    // ti / di читаются как ち / ぢ, но в слове с ティ / ディ это ティ / ディ
    if (/てぃ|でぃ/.test(hira(expected)) && /(^|[^t])ti|di/i.test(input) && same(input.replace(/ti/gi, "thi").replace(/di/gi, "dhi"), expected)) return true;
    let a = hira(toKana(input)).replace(/[\s・、。]/g, ""), b = hira(expected).replace(/[\s・、。]/g, "");
    if (/ー/.test(expected)) { a = collapse(a); b = collapse(b) }
    return a === b;
  }
  return {toKana, same, hira};
})();
