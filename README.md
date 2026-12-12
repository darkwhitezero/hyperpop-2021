<p align="center">
  <img src="assets/readme/hero-en.svg" width="100%" alt="HYPERPOP-2021 — name the track from its cover">
</p>

<p align="center">
  <b>English</b> · <a href="README.ru.md">Русский</a>
</p>
<p align="center">
  <a href="https://darkwhitezero.github.io/hyperpop-2021/"><b>Open the site ↗</b></a>　·　<a href="https://darkwhitezero.github.io/hyperpop-2021/#quiz"><b>Play the quiz ↗</b></a>
</p>

I turned the Russian hyperpop I listened to in 2021 into a game. Can you name ten tracks from their blurry covers? Each second brings the artwork into focus. The site and quiz are in Russian.

![The first question with a timer, difficulty label and four choices](assets/readme/site-quiz.webp)

Select **«Поделиться результатами»** to download a 1080 × 600 PNG with the title and score you earned on this run. Send it to a friend so they can scan the QR code and try to beat you.

![A downloadable scorecard for nine correct answers, earning the Scene Veteran title](assets/readme/result-9.png)

## History and music

[How hyperpop reached Russia](https://darkwhitezero.github.io/hyperpop-2021/#history) traces a path from PC Music and 100 gecs to anime edits and emo rap. Each part of the timeline links to its sources.

Explore [six releases](https://darkwhitezero.github.io/hyperpop-2021/#artists). Hover over a cover or press Tab to choose Spotify, VK Music, Yandex Music or YouTube Music. On mobile the links are always visible. I chose «Звезда упала» for Eve and «Сердце» for «Две тысячи семнадцатый». Playback depends on your region and account.

<details>
<summary>Home page, releases and Spotify play counts</summary>

![The opening screen with the Digital Feelings headline](assets/readme/site-hero.webp)
![Six release cards with music platform links](assets/readme/site-releases.webp)
![Total and average Spotify play counts](assets/readme/site-stats.webp)

</details>

## How to play

Every run shuffles ten questions and four choices per question. You have **15 seconds** to answer. When you choose a title or time runs out, the game reveals the cover, track name and artists.

| Correct | Title | Star |
| --- | --- | --- |
| 0–3 | Rookie | — |
| 4–6 | Warming up | — |
| 7 | In the know | Bronze |
| 8 | Riding the wave | Silver |
| 9 | Scene veteran | Gold |
| 10 | Legend of 2021 | [Holographic](assets/readme/result-10.png) |

Your best star stays in this browser’s `localStorage`. Hover, focus or tap the star in the header to see your record. Press Escape to dismiss the tooltip.

## Run locally

HTML, CSS and JavaScript with no build step or dependencies. Canvas draws the card in your browser. Reduced motion replaces the background video with a still poster. The video went from 49.2 to 22.76 MB.

Open `index.html` to use the counts saved in the HTML. To load updated data and test persistent awards, run a local server from the project directory and visit [localhost:8000](http://localhost:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Run `node --test` with Node.js 20 or newer to check the project.

## Sources and license

GitHub Actions checks Spotify play counts for six tracks daily. The date on the page refers to the [last complete snapshot](assets/data/playcounts.json).

<details>
<summary>Artwork and quiz difficulty</summary>

Track names link to releases on Apple Music. The numbers link to Deezer track records. «Рядом» comes from MOONCHILD and «Девочка-аниме» uses the REVENGE cover. The nightcore version appears on the internet l0ve single.

[Deezer Rank](https://beets.readthedocs.io/en/v2.1.0/plugins/deezer.html) measures relative popularity. The [catalog](js/quiz-data.js) uses a snapshot from 13 December 2026. It cannot tell us how often people listened in 2021. Ranked from highest to lowest, the first three tracks are easy, the next four medium and the last three hard.

| Track · Apple Music | Deezer Rank |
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

Code is available under the [MIT license](LICENSE). Music and artwork belong to their respective rights holders. The GitHub mark comes from [Octicons](https://github.com/primer/octicons).

<sub>Designed by <b>darkwhitezero</b> // 13.12.2026</sub>
