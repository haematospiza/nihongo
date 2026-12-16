// 日本語 · данные для грамматических режимов: глаголы (活) и частицы (助).

// ===== Глаголы. Строка: «словарная форма:группа:en:uk». Группа: ru (る-глагол), u (う-глагол), x (する, くる).
// Из словарной формы строятся 4 вежливые формы: ます / ません / ました / ませんでした.
window.VERBS = `
たべる:ru:to eat:їсти
のむ:u:to drink:пити
する:x:to do:робити
くる:x:to come:приходити
いく:u:to go:іти, їхати
かえる:u:to go home:повертатися
おきる:ru:to get up:вставати
ねる:ru:to sleep:спати
きく:u:to listen, ask:слухати, питати
よむ:u:to read:читати
みる:ru:to watch, see:дивитися
はなす:u:to speak:говорити
かう:u:to buy:купувати
かく:u:to write:писати
まつ:u:to wait:чекати
わかる:u:to understand:розуміти
とる:u:to take:брати
ある:u:there is (things):є (про речі)
いる:ru:there is (living):є (про живих)
`.trim().split("\n").map(l => { const [v, g, en, uk] = l.split(":"); return {v, g, en, uk} });

// ===== Частицы. Предложения из пройденного; частица в [скобках] становится пропуском.
// [に/へ]: верны оба варианта. Перевод нужен: без него は и も не отличить.
// Строка: «предложение | en | uk».
window.PARTICLE_SENTENCES = `
わたし[は] がくせいです。 | I am a student. | Я студент.
たなかさん[も] がくせいです。 | Tanaka is a student too. | Танака теж студент.
わたし[も] がくせいじゃないです。 | I'm not a student either. | Я теж не студент.
コーヒー[を] のみます。 | I drink coffee. | Я пʼю каву.
おちゃ[も] のみます。 | I drink tea too. | Чай я теж пʼю.
うち[に/へ] かえります。 | I go home. | Я йду додому.
ともだち[と] にほん[に/へ] いきます。 | I'm going to Japan with a friend. | Я їду в Японію з другом.
かんこく[にも/へも] いきます。 | I'm going to Korea too. | У Корею теж поїду.
うち[で] ばんごはん[を] たべます。 | I eat dinner at home. | Я вечеряю вдома.
がっこう[でも] ひるごはん[を] たべます。 | I eat lunch at school too. | У школі я теж обідаю.
わたし[の] ねこ[は] テレビ[の] うえ[に] います。 | My cat is on the TV. | Моя кішка на телевізорі.
ねこ[が] います。 | There is a cat. | Є кішка.
いぬ[も] います。 | There is a dog too. | Собака теж є.
ともだち[と] えいが[を] みます。 | I watch a movie with a friend. | Я дивлюся фільм із другом.
おかあさん[とも] よく はなします。 | I often talk with my mom too. | З мамою я теж часто розмовляю.
コーヒー[と] ケーキ[を] ください。 | Coffee and cake, please. | Каву й торт, будь ласка.
どようび[に] テスト[が] あります。 | There is a test on Saturday. | У суботу є тест.
にちようび[にも] テスト[が] あります。 | There is a test on Sunday too. | У неділю теж є тест.
しちじはん[に] おきます。 | I get up at 7:30. | Я встаю о 7:30.
じゅうにじ[に] ねます。 | I go to bed at 12. | Я лягаю спати о 12.
これ[は] なんです[か]。 | What is this? | Що це?
ラーメン[が] すきです。 | I like ramen. | Мені подобається рамен.
いもうと[も] ねこ[が] すきです。 | My younger sister likes cats too. | Моїй сестрі теж подобаються кішки.
きっさてん[で] コーヒー[を] のみます。 | I drink coffee at a café. | Я пʼю каву в кавʼярні.
としょかん[で] ほん[を] よみます。 | I read books in the library. | Я читаю книжки в бібліотеці.
としょかん[は] だいがく[の] うしろです。 | The library is behind the university. | Бібліотека за університетом.
びょういん[は] ホテル[と] だいがく[の] あいだです。 | The hospital is between the hotel and the university. | Лікарня між готелем та університетом.
ほん[は] テレビ[の] した[に] あります。 | The book is under the TV. | Книжка під телевізором.
ホテル[の] なか[に] きっさてん[が] あります。 | There is a café inside the hotel. | У готелі є кавʼярня.
わたし[も] にほんご[が] わかります。 | I understand Japanese too. | Я теж розумію японську.
えいご[も] はなします。 | I speak English too. | Англійською я теж говорю.
わたし[の] せんこう[は] えいごです。 | My major is English. | Моя спеціальність англійська.
きのう[は] げつようびでした。 | Yesterday was Monday. | Учора був понеділок.
きょう[は] すいようびです。 | Today is Wednesday. | Сьогодні середа.
ともだち[は] だいがくせいじゃないです。 | My friend is not a university student. | Мій друг не студент.
スーパー[で] パン[を] かいます。 | I buy bread at the supermarket. | Я купую хліб у супермаркеті.
ジュース[も] かいます。 | I buy juice too. | Сік я теж купую.
コンビニ[でも] ビール[を] かいます。 | I buy beer at the convenience store too. | Пиво я купую й у мінімаркеті.
あした[は] ともだち[と] ラーメン[を] たべます。 | Tomorrow I'll eat ramen with a friend. | Завтра я їм рамен із другом.
おとうと[は] まいばん ゲーム[を] します。 | My younger brother plays games every evening. | Мій брат щовечора грає в ігри.
おねえさん[は] かいしゃいんです。 | My older sister is an office worker. | Моя старша сестра офісна працівниця.
いぬ[も] うち[に] います。 | The dog is at home too. | Собака теж удома.
`.trim().split("\n").map(l => { const [jp, en, uk] = l.split("|").map(x => x.trim()); return {jp, en, uk} });
