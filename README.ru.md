<p align="center">
  <img src="./assets/readme/hero.svg" width="100%"
       alt="hyperpop-2021 — одностраничный визуальный срез русского гиперпопа 2021 года и список релизов с числом прослушиваний в Spotify">
</p>

<p align="center">
  <a href="README.md">English</a> · <b>Русский</b>
  <br>
  <a href="https://darkwhitezero.github.io/hyperpop-2021/"><b>Открыть сайт →</b></a>
</p>

Одностраничный сайт о русскоязычной волне гиперпопа 2021 года. В «Истории» собраны материалы о PC Music, 100 gecs, TikTok и местной сцене. В «Героях» можно послушать шесть треков, а в игре — узнать десять других по размытым обложкам.

## // ЗАПУСК

Сайт работает без сборки и установки пакетов. Откройте `index.html` или выполните из корня проекта команду и перейдите на [localhost:8000](http://localhost:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

При открытии файла напрямую счётчики берут сохранённые значения из HTML. Для загрузки обновлений и проверки сохранения награды рекомендуется локальный HTTP-сервер с постоянным портом.

![Главная страница](assets/readme/site-hero.webp)

## // ГЕРОИ

Наведите курсор на карточку или перейдите к ней клавишей Tab. На телефоне ссылки видны сразу под обложкой. У каждого трека четыре площадки — Spotify, VK Музыка, Яндекс Музыка и YouTube Music. Доступность воспроизведения зависит от региона и аккаунта.

| Исполнители | Трек в карточке и в статистике |
| --- | --- |
| Sqwore | [Звезда упала](https://open.spotify.com/track/39snjPFl16gzKojy0nYxrt) с альбома Eve |
| 17 SEVENTEEN | [Сердце](https://open.spotify.com/track/2SBHnbaJdUwhePjp5eEvgn) с EP «Две тысячи семнадцатый» |
| rizza, Sqwore | [плачь](https://open.spotify.com/track/3yCKABoZU3FVFuyVBc5VlM) |
| quiizzzmeow | [Aomine Daiki](https://open.spotify.com/track/37yN0KkJCQ1d9vlxEjbBlX) |
| 17 SEVENTEEN, TREEPSIDE, PINQ | [USB](https://open.spotify.com/track/2feVO08HAtBx0zBqlyOGGO), октябрьская версия |
| WENARO, LXNER | [Лёд](https://open.spotify.com/track/7CMV5bdIXxN4SB0W6wzHDW) |

![Карточки релизов](assets/readme/site-releases.webp)

## // УГАДАЙ ТРЕК

На каждой из десяти обложек выберите один из четырёх вариантов за 15 секунд. После ответа или тайм-аута откроются обложка, название и исполнители. В каждой новой попытке меняется порядок вопросов и ответов.

| Верно | Достижение |
| --- | --- |
| 7 | В теме · бронза |
| 8 | На волне · серебро |
| 9 | Старожил сцены · золото |
| 10 | Легенда 2021 · голографическая звезда |

Лучшая награда хранится в `localStorage` этого браузера для адреса сайта. Наведите курсор на звезду рядом с логотипом, нажмите на неё или перейдите к ней клавишей Tab. Escape закрывает подсказку.

![Викторина](assets/readme/site-quiz.webp)

## // ДАННЫЕ И КОД

- `script.js` связывает шесть счётчиков с [файлом прослушиваний](assets/data/playcounts.json) через Spotify ID. GitHub Actions ежедневно пытается обновить файл. Дата на странице относится к последнему полному набору.
- В `js/` каталог викторины, её правила и работа с DOM разделены между тремя файлами. Игра не обращается к внешним API.
- `style.css` отвечает за сетку, типографику, контраст и анимации. При ограничении движения вместо фонового MP4 загружается постер. Размер видео уменьшен с 49,2 до 22,76 МБ.
- Команда `node --test` запускает проверки каталога, карточек, счётчиков, таймера и наград на Node.js 20 или новее.

![Общее и среднее число прослушиваний выбранных треков](assets/readme/site-stats.webp)

## // ДИЗАЙН-СИСТЕМА

Токены объявлены в `:root` внутри [`style.css`](style.css).

| Роль | Токен | Значение |
| --- | --- | --- |
| Фон страницы | `--bg-dark` | `#0a0f1f` |
| Акцент / ссылки | `--neon-blue` | `#5bb9ff` |
| Акцент / заголовки секций | `--neon-pink` | `#ff6aa7` |
| Светлый акцент | `--neon-cyan` | `#9ad9ff` |
| Стекло | `--glass-bg` | `rgba(12, 18, 34, 0.7)` |
| Граница стекла | `--glass-border` | `rgba(255, 255, 255, 0.12)` |
| Дисплейный шрифт | `--font-display` | Unbounded 700/900, italic uppercase |
| Основной шрифт | `--font-main` | Montserrat 400/800 |
| Технический шрифт | `--font-code` | JetBrains Mono, `letter-spacing: 0.12–0.2em` |

Радиусы — `16px` — стеклянные блоки, `8px` — обложки, `999px` — пилюли и кнопки, `4–6px` — теги.
Сетка фона — `32px`. Повторяющийся мотив — префикс `//` перед заголовками секций.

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

## // ЛИЦЕНЗИЯ

[MIT](LICENSE). Обложки и музыка принадлежат правообладателям и использованы как иллюстрация сцены.

<sub>Designed by <b>darkwhitezero</b> — 13.12.2026</sub>
