// 日本語 · азбука для режима かな. Хирагана и катакана, основные знаки и со знаками ゛ ゜.
// Строка: «знак:ромадзи» через пробел; катакана получается из хираганы сдвигом кода.
// ぢ/づ не включены: читаются как じ/ず и только путают при вводе.
window.KANA = (() => {
  const BASIC = "あ:a い:i う:u え:e お:o か:ka き:ki く:ku け:ke こ:ko さ:sa し:shi す:su せ:se そ:so た:ta ち:chi つ:tsu て:te と:to な:na に:ni ぬ:nu ね:ne の:no は:ha ひ:hi ふ:fu へ:he ほ:ho ま:ma み:mi む:mu め:me も:mo や:ya ゆ:yu よ:yo ら:ra り:ri る:ru れ:re ろ:ro わ:wa を:wo ん:n";
  const MARKS = "が:ga ぎ:gi ぐ:gu げ:ge ご:go ざ:za じ:ji ず:zu ぜ:ze ぞ:zo だ:da で:de ど:do ば:ba び:bi ぶ:bu べ:be ぼ:bo ぱ:pa ぴ:pi ぷ:pu ぺ:pe ぽ:po";
  const kata = s => [...s].map(c => c >= "ぁ" && c <= "ゖ" ? String.fromCharCode(c.charCodeAt(0) + 0x60) : c).join("");
  // ряды: あ か さ た な は ま や ら わ (основные) и が ざ だ ば ぱ (со знаками ゛゜)
  const ROWS = "あいうえお かきくけこ さしすせそ たちつてと なにぬねの はひふへほ まみむめも やゆよ らりるれろ わをん がぎぐげご ざじずぜぞ だでど ばびぶべぼ ぱぴぷぺぽ".split(" ");
  const rowOf = h => ROWS.find(r => r.includes(h))[0];
  const out = [];
  for (const [group, line] of [["basic", BASIC], ["marks", MARKS]]) for (const p of line.split(" ")) {
    const [h, r] = p.split(":");
    for (const [script, c] of [["hira", h], ["kata", kata(h)]]) {
      // ключ прогресса с приставкой 仮:, чтобы не путать со словами (に и ご есть в наборе «Числа»)
      const w = ["仮:" + c, {en: r, uk: r}, c, [c]]; w.shown = c; w.script = script; w.group = group; w.row = rowOf(h); out.push(w);
    }
  }
  return out;
})();
// Похожие на вид знаки: главные ловушки в вариантах
window.KANA_LOOK = ["ぬ め", "ね れ わ", "さ ち", "き さ", "は ほ", "る ろ", "あ お", "い り", "こ に", "う ら", "け は", "ま も", "し つ", "そ ろ", "く へ",
  "シ ツ", "ソ ン", "ノ メ", "ク ケ タ", "ウ ワ", "コ ユ", "チ テ", "ナ メ", "ル レ", "ヌ ス", "フ ラ ヲ", "ア マ", "セ サ", "ロ コ", "ハ ル",
  "が か", "ば ぱ", "び ぴ", "ぶ ぷ", "べ ぺ", "ぼ ぽ", "バ パ", "ビ ピ", "ブ プ", "ベ ペ", "ボ ポ"
];
