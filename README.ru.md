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

В опубликованной версии лучшая звезда хранится в `localStorage` этого браузера. В учебной локальной версии для вошедшего игрока она вычисляется из его лучшей сохранённой попытки в PostgreSQL. У гостя достижение существует только в текущей игре.

## Учебная локальная версия

Учебный режим запускает тот же фронтенд вместе с Flask и PostgreSQL. Он предназначен для локальной защиты и не меняет опубликованный GitHub Pages.

1. Создай `.env` по образцу `.env.example` и задай разные непустые значения `POSTGRES_PASSWORD` и `FLASK_SECRET_KEY`.
2. Запусти приложение из корня репозитория.

```powershell
docker compose config --quiet
docker compose up --build -d --wait
```

3. Открой [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Если порт занят, задай `HYPERPOP_PORT` в `.env` и открой этот порт. Остановить контейнеры можно командой `docker compose down`. Именованный том PostgreSQL сохраняет попытки между обычными перезапусками.

В учебной версии история жанра открывается по адресу `/history`, а игра — по адресу `/quiz`. Старые ссылки `/#history` и `/#quiz` по-прежнему открывают превью на главной со ссылками на полные страницы. Canvas рисует PNG-карточку в браузере. QR на карточке открывает публичный квиз.

### Что показать на защите

1. Зарегистрировать пользователя, повторить регистрацию с тем же логином и показать понятную ошибку.
2. Войти, пройти квиз, сохранить результат и обновить страницу.
3. Открыть «Мои попытки», изменить заметку, отменить удаление, затем подтвердить удаление.
4. Выйти и показать гостевую игру и скачивание PNG без сохранения попытки.
5. Войти второй учётной записью и показать, что попытки первого пользователя недоступны.

### Требования учебной версии

Функциональные требования включают регистрацию, вход и выход, сохранение результата квиза, просмотр и редактирование личной истории, удаление попытки с подтверждением, гостевой режим и PNG-карточку. Нефункциональные требования включают локальный запуск в Docker Compose, постоянное хранение в PostgreSQL, параметризованные запросы, cookie-сессию, CSRF-проверку изменяющих запросов, проверку ввода на HTML5, JavaScript и Python и отсутствие доступа к чужим данным.

```mermaid
flowchart LR
    Browser[Браузер\nHTML, CSS, JavaScript] -->|fetch /api, cookie, CSRF| Flask[Flask]
    Flask -->|параметризованные SQL-запросы| Postgres[(PostgreSQL)]
    Flask -->|HTML и статические файлы| Browser
```

```mermaid
erDiagram
    users ||--o{ quiz_attempts : saves
    users {
        bigint id PK
        varchar login UK
        text password_hash
        timestamptz created_at
    }
    quiz_attempts {
        bigint id PK
        bigint user_id FK
        uuid run_id
        smallint score
        text note
        timestamptz created_at
    }
```

SQL-примеры находятся в [docs/sql-examples.sql](docs/sql-examples.sql). Для проверки проекта выполни `node --test`, затем запусти интеграционные проверки с PostgreSQL:

```powershell
docker compose -p hyperpop-lab-test up -d --wait db
docker compose -p hyperpop-lab-test run --build --rm app python -m unittest discover -s tests -p test_api.py
docker compose -p hyperpop-lab-test down
```

### Чек-лист скриншотов для отчёта

Снимки делать после реального прогона и приложить краткие пояснения: регистрация, вход, итог квиза, сохранение результата, история после перезагрузки, редактирование заметки, отмена удаления, подтверждённое удаление и выход. Исходный код и скрипт БД приложить к отчёту. Полный Word-отчёт в репозитории не создаётся.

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
