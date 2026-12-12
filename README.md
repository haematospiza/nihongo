# 日本語

Тренажёр японских слов: https://haematospiza.github.io/nihongo

Статический сайт без сборки: HTML, CSS и обычный JavaScript. Прогресс хранится в браузере и в Supabase.

## Устройство

```
index.html            главная
quiz/ type/ kanji/    раунды: Квиз, Набор и Диктант (?m=dict), Кандзи
match/ blitz/ survival/ where/   игры: Пары, Блиц, Выживание, Где кошка
numbers/              числа на слух: цены, время, числа
css/site.css          общие стили
data/words.js         наборы слов
data/kanji.js         кандзи и слова с ними
js/strings.js         все надписи (EN, UK)
js/core.js            настройки, тема, ромадзи, озвучка, версия
js/memory.js          уровни слов (Лейтнер, FSRS за флагом), выбор слов, варианты ответа
js/sync.js            вход и синхронизация с Supabase
js/ui.js              шапка, настройки, 注, экран перед игрой и после
js/round.js           общий раунд для Квиза, Набора и Кандзи
js/arcade.js          общий движок Блица и Выживания
js/home.js            главная
js/romaji.js          ромадзи → кана при вводе
config.js             адрес и публичный ключ Supabase
supabase.sql          таблицы и функции базы
tests/smoke.py        прогон всех страниц (Playwright)
```

Страница подключает файлы по порядку: `config, data/words, js/strings, js/core, js/memory, js/sync, js/ui`, дальше свои.

## Версия

`VERSION` в `js/core.js` и `?v=` у всех подключений меняются вместе с каждым обновлением: так браузер не берёт старые файлы из кэша.
