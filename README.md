<p align="center">
  <img src="./assets/readme/hero-en.svg" width="100%"
       alt="hyperpop-2021: a one-page visual snapshot of Russian hyperpop in 2021, with a list of releases and their Spotify play counts">
</p>

<p align="center">
  <b>English</b> · <a href="README.ru.md">Русский</a>
  <br>
  <a href="https://darkwhitezero.github.io/hyperpop-2021/"><b>Open the live site →</b></a>
</p>

A Russian-language site about the 2021 hyperpop scene. Follow the timeline from PC Music and 100 gecs to Russian anime edits and emo rap. Explore six releases, then try to recognize ten more tracks from their blurred covers.

[Presentation guide in Russian](docs/defense.md) · [Project audit](docs/audit.md) · [Quiz sources and difficulty](assets/covers/SOURCES.md)

## // RUN IT

Open `index.html` directly or run the following command in the project directory and visit [localhost:8000](http://localhost:8000/). The site has no build step or package dependencies.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Opening a file directly uses the snapshot in the HTML. Use HTTP on a consistent port for the latest published counts and reliable badge storage.

![The home screen](assets/readme/site-hero.webp)

## // HEROES

Hover over a cover or tab to a link. On touchscreens the four links appear below each cover. Each leads to the selected recording on Spotify, VK Music, Yandex Music or YouTube Music. Playback depends on your region and account.

| Artists | Track used for links and play counts |
| --- | --- |
| Sqwore | [Звезда упала](https://open.spotify.com/track/39snjPFl16gzKojy0nYxrt) from Eve |
| 17 SEVENTEEN | [Сердце](https://open.spotify.com/track/2SBHnbaJdUwhePjp5eEvgn) from Две тысячи семнадцатый |
| rizza, Sqwore | [плачь](https://open.spotify.com/track/3yCKABoZU3FVFuyVBc5VlM) |
| quiizzzmeow | [Aomine Daiki](https://open.spotify.com/track/37yN0KkJCQ1d9vlxEjbBlX) |
| 17 SEVENTEEN, TREEPSIDE, PINQ | [USB](https://open.spotify.com/track/2feVO08HAtBx0zBqlyOGGO), October version |
| WENARO, LXNER | [Лёд](https://open.spotify.com/track/7CMV5bdIXxN4SB0W6wzHDW) |

![Release cards](assets/readme/site-releases.webp)

## // NAME THE TRACK

Each round offers four choices and 15 seconds to identify a blurred cover. Answer or let the timer expire to reveal the artwork and credits. All ten tracks and their choices are shuffled on every attempt.

Earn a bronze star for seven correct answers, silver for eight, gold for nine and a holographic star for ten. The highest award persists in this browser’s `localStorage` for the site. Hover, focus or tap the star beside the logo to view the record. Press Escape to dismiss it.

![Cover quiz](assets/readme/site-quiz.webp)

## // DATA AND CODE

- `script.js` matches the six counters by Spotify ID to the [published JSON](assets/data/playcounts.json). GitHub Actions attempts a daily refresh. The displayed date belongs to the last complete snapshot.
- Three files in `js/` separate the track catalog, quiz logic and DOM events. The quiz needs no external API calls.
- `style.css` controls layout, contrast and motion. Reduced motion uses a still poster. The background MP4 went from 49.2 MB to 22.76 MB.
- Run `node --test` with Node.js 20 or newer to check track data, platform links, statistics, timing and awards.

![Total and average plays across the six tracks](assets/readme/site-stats.webp)

## // DESIGN SYSTEM

The tokens live in `:root` inside [`style.css`](style.css).

| Role | Token | Value |
| --- | --- | --- |
| Page background | `--bg-dark` | `#0a0f1f` |
| Accent / links | `--neon-blue` | `#5bb9ff` |
| Accent / section headings | `--neon-pink` | `#ff6aa7` |
| Light accent | `--neon-cyan` | `#9ad9ff` |
| Glass | `--glass-bg` | `rgba(12, 18, 34, 0.7)` |
| Glass border | `--glass-border` | `rgba(255, 255, 255, 0.12)` |
| Display font | `--font-display` | Unbounded 700/900, italic uppercase |
| Body font | `--font-main` | Montserrat 400/800 |
| Technical font | `--font-code` | JetBrains Mono, `letter-spacing: 0.12–0.2em` |

Radii include `16px` for glass blocks, `8px` for covers, `999px` for pills and platform links, `4–6px` for tags.
The background grid is `32px`. The recurring motif is the `//` prefix in front of section headings.

## // LICENSE

[MIT](LICENSE). Covers and music belong to their rights holders and are used here to illustrate the scene.

<sub>Designed by <b>darkwhitezero</b>, 18.01.2026</sub>
