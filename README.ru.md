<p align="center">
  <img src="assets/readme/hero.svg" width="100%" alt="HYPERPOP-2021 — угадай трек по обложке">
</p>

<p align="center">
  <a href="README.md">English</a> · <b>Русский</b>
</p>
<p align="center">
  <a href="https://darkwhitezero.github.io/hyperpop-2021/"><b>Открыть сайт ↗</b></a>　·　<a href="https://darkwhitezero.github.io/hyperpop-2021/#quiz"><b>Пройти викторину ↗</b></a>
</p>

Я собрал музыку, которую слушал в 2021 году, и сделал из неё игру. Попробуй узнать десять треков русского гиперпопа по размытым обложкам. С каждой секундой картинка становится чётче.

![Первый вопрос игры с таймером, сложностью и четырьмя вариантами ответа](assets/readme/site-quiz.webp)

После игры нажми **«Поделиться результатами»**. Скачается PNG размером 1080 × 600 со званием и счётом этой попытки. Отправь картинку другу, чтобы он открыл игру по QR-коду и попробовал побить твой результат.

![Карточка за девять верных ответов со званием «Старожил сцены»](assets/readme/result-9.png)

## История и музыка

[Как гиперпоп добрался до России](https://darkwhitezero.github.io/hyperpop-2021/#history) — от экспериментов PC Music и 100 gecs до аниме-эдитов и эмо-рэпа. В каждом разделе истории есть ссылки на источники.

В [подборке](https://darkwhitezero.github.io/hyperpop-2021/#artists) шесть релизов. Наведи курсор на обложку или нажми Tab, чтобы выбрать Spotify, VK Музыку, Яндекс Музыку или YouTube Music. На телефоне ссылки видны сразу. Для Eve я выбрал «Звезда упала», для «Две тысячи семнадцатый» — «Сердце». Доступность записи зависит от региона и аккаунта.

<details>
<summary>Главная страница, релизы и прослушивания в Spotify</summary>

![Главная страница с заголовком «Цифровые чувства»](assets/readme/site-hero.webp)
![Шесть карточек с кнопками музыкальных сервисов](assets/readme/site-releases.webp)
![Сумма и среднее число прослушиваний](assets/readme/site-stats.webp)

</details>

## Правила игры

Каждая попытка перемешивает десять вопросов и четыре варианта ответа к каждому. На выбор есть **15 секунд**. После ответа или по истечении времени откроются обложка, название и исполнители.

| Верно | Звание | Звезда |
| --- | --- | --- |
| 0–3 | Новичок | — |
| 4–6 | На разогреве | — |
| 7 | В теме | Бронза |
| 8 | На волне | Серебро |
| 9 | Старожил сцены | Золото |
| 10 | Легенда 2021 | [Голографическая](assets/readme/result-10.png) |

Лучшая звезда хранится в `localStorage` этого браузера. Наведи на неё курсор, перейди к ней клавишей Tab или коснись её в шапке сайта. Escape закрывает подсказку.

## Локальный запуск

HTML, CSS и JavaScript без сборки и зависимостей. Canvas рисует карточку прямо в браузере. При ограничении движения фон заменяется постером. Видео уменьшено с 49,2 до 22,76 МБ.

Открой `index.html` для просмотра с сохранёнными в HTML числами. Для загрузки обновлённых данных и проверки рекорда запусти из корня проекта локальный сервер и открой [localhost:8000](http://localhost:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Для проверки проекта выполни `node --test` с Node.js 20 или новее.

## Источники и лицензия

GitHub Actions ежедневно проверяет прослушивания в Spotify для шести треков. Дата на сайте относится к [последнему полному набору данных](assets/data/playcounts.json).

<details>
<summary>Обложки и сложность вопросов</summary>

Названия ведут на релизы в Apple Music, числа — на записи в Deezer. Для «Рядом» взята версия с MOONCHILD, для «Девочка-аниме» — обложка REVENGE. Версия nightcore входит в сингл internet l0ve.

[Deezer Rank](https://beets.readthedocs.io/en/v2.1.0/plugins/deezer.html) отражает относительную популярность на 13 декабря 2026 года. По этому срезу нельзя судить о прослушиваниях в 2021 году. В [каталоге](js/quiz-data.js) хранится один срез для всех треков. Первые три по убыванию рейтинга получают уровень «Легко», следующие четыре — «Средне», последние три — «Сложно».

| Трек · Apple Music | Deezer Rank |
| --- | ---: |
| [hyperpop luv](https://music.apple.com/us/album/hyperpop-luv/1889111902?i=1889111904) | [67161](https://api.deezer.com/track/3929113961) |
| [internet l0ve nightcore](https://music.apple.com/us/album/internet-l0ve-nightcore/1581388388?i=1581388415) | [40992](https://api.deezer.com/track/1465767202) |
| [memories remain](https://music.apple.com/us/album/memories-remain/1833561062?i=1833561065) | [18735](https://api.deezer.com/track/3510777341) |
| [psiblades](https://music.apple.com/us/album/psiblades/1587901668?i=1587901670) | [164050](https://api.deezer.com/track/1509422502) |
| [untitled](https://music.apple.com/us/album/untitled-single/1569176191) | [139500](https://api.deezer.com/track/1383937882) |
| [Девочка-аниме](https://music.apple.com/us/album/%D0%B4%D0%B5%D0%B2%D0%BE%D1%87%D0%BA%D0%B0-%D0%B0%D0%BD%D0%B8%D0%BC%D0%B5/1594888284?i=1594888285) | [99276](https://api.deezer.com/track/1555902892) |
| [Жвачка](https://music.apple.com/us/album/%D0%B6%D0%B2%D0%B0%D1%87%D0%BA%D0%B0/1680696158?i=1680696417) | [9568](https://api.deezer.com/track/2222563337) |
| [Конфетка](https://music.apple.com/us/album/%D0%BA%D0%BE%D0%BD%D1%84%D0%B5%D1%82%D0%BA%D0%B0/1680695064?i=1680695282) | [39574](https://api.deezer.com/track/2222562447) |
| [Рядом](https://music.apple.com/us/album/%D1%80%D1%8F%D0%B4%D0%BE%D0%BC-feat-17-seventeen-hariki/1821329483?i=1821329488) | [2229](https://api.deezer.com/track/1421624392) |
| [Холодное оружие](https://music.apple.com/us/album/%D1%85%D0%BE%D0%BB%D0%BE%D0%B4%D0%BD%D0%BE%D0%B5-%D0%BE%D1%80%D1%83%D0%B6%D0%B8%D0%B5-single/1657187942) | [131587](https://api.deezer.com/track/2036010127) |

</details>

Код распространяется по [лицензии MIT](LICENSE). Музыка и обложки принадлежат правообладателям. Иконка GitHub взята из [Octicons](https://github.com/primer/octicons).

<sub>Designed by <b>darkwhitezero</b> // 13.12.2026</sub>
