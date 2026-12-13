# Картинки: что нужно, как просить, как вырезать

## Что делается картинками, а что кодом

| Картинками (генератор) | Кодом |
|---|---|
| герой в каждой позе | комната, вид сбоку, разрез, карта |
| сложные предметы (котёл, сундук, книги, лампа) | свет, лучи, пыль, частицы, вода, жидкий металл |
| здания для декораций (фасады) | орнаменты, медальоны, переходы |
| толпа, всадник, животные | стрелки, маршруты, счётчики, карточки, инфографика |

Фоновые картинки на весь кадр не заказывай: ролики с красивым фоном и слабым движением смотрят хуже.
События показываются предметами, которые двигаются.

## Общие правила для всех PNG

- Ровный средне-серый фон `#808080`, без пола, без тени, без свечения на фоне, без текста. Так `cutout.py`
  вырезает чисто.
- Объект целиком в кадре, с полями вокруг.
- Люди без лиц: вид со спины или 3/4 со спины, лицо отвёрнуто или гладкое. У животных не видно глаз
  (голова отвёрнута, тень, шоры).
- **Все позы одной сцены смотрят в одну сторону** (к окну). Сразу пиши в промте, откуда смотрит камера:
  «seen from behind», «three-quarter back view from his left».
- Описание героя повторяй в каждом промте слово в слово (возраст, рост, борода, одежда, цвет).
  Если среда позволяет приложить картинку, прикладывай первую удачную позу героя как референс.
- Блок STYLE из `image-styles.md` (выбранный) — в конце каждого промта без изменений.
- Здания — «straight side elevation like a theatre flat», чтобы их можно было ставить в разрез и на улицу.
- Предметы времени истории — без анахронизмов (проверь, был ли купол, монета, лампа в ту эпоху).
- Имена файлов: `hero_<поза>.png`, `obj_<предмет>.png`, `<персонаж>_<поза>.png`. Сохранять в `img/` проекта.

## Шаблоны

**Поза героя**
```
Full body, head to toe, centered. <ОПИСАНИЕ ГЕРОЯ СЛОВО В СЛОВО>. <ПОЗА: что делает, руки, голова>, seen from behind (back view), facing away from the viewer. The face is not visible at all. <НАСТРОЕНИЕ>, soft warm rim light on the shoulders. Plain flat medium-gray background (#808080), no floor, no cast shadow, no other props, no text. Vertical 9:16. <STYLE>
```

**Предмет**
```
<ПРЕДМЕТ: материал, цвет, состояние, детали>. Seen from the front and slightly above. Isolated on a plain flat medium-gray background (#808080), evenly lit, no cast shadow, no floor, no table, no glow or light halo on the background, no other objects, no text. The whole object fits in the frame with empty margins around it. <STYLE>
```

**Здание-декорация**
```
<ЗДАНИЕ и эпоха>, seen in a straight side elevation like a theatre flat: <стены, крыша, окна, двери, детали>. Soft even daylight. Isolated architecture on a plain flat medium-gray background (#808080), no ground, no sky, no cast shadow, no people, no inscriptions, no text. Horizontal 16:9. <STYLE>
```

**Негативный промт (люди)**
```
face, eyes, eyebrows, nose, mouth, facial features, visible face, looking at the viewer, photorealistic, photo, live action, 3D render, glossy CGI, plastic skin, anime, chibi, extra fingers, distorted hands, extra limbs, text, letters, watermark, logo, signature, star pattern, eight-pointed star, hexagram, busy background, gradient background, floor, cast shadow
```

**Негативный промт (предметы и здания)**
```
background scene, sky, ground, floor, table, cast shadow, light rays, glow halo on the background, people, hands, face, eyes, text, letters, numbers, inscriptions, calligraphy, watermark, logo, star pattern, eight-pointed star, hexagram, photorealistic, photo, glossy CGI
```

Дополняй негатив по теме: для толпы — «women, hoods, headscarves, veils, rows» (если толпа должна быть мужской
и не в рядах намаза), для предметов — «gold, brass» (если человек не хочет золота) и т. п.

## Как выдать список (когда сам не генерируешь)

Для каждой картинки: номер, имя файла жирным, по-русски зачем она (одна строка), промт в своём блоке кода.
Потом негативные промты отдельными блоками. В начале — куда сохранять и что прикладывать как референс.
Укажи, какие картинки можно взять из прошлых роликов без новой генерации. Сохрани всё ещё и в
`промты_png.txt` в папке проекта.

## Как генерировать самому (когда умеешь)

1. Генерируй по одной картинке на промт, квадрат или вертикаль, как в промте.
2. Проверь каждую: фон ровный серый? нет лица и глаз? поза смотрит туда, куда нужно? нет текста и звёзд?
   руки и пальцы в порядке? Не прошла — перегенерируй с уточнением.
3. Сохрани под точным именем в `img/`.

## Вырезка

```bash
python scripts/cutout.py img/hero_stand.png public/people/hero_stand.png
python scripts/cutout.py img/obj_lamp.png public/obj/lamp.png --multi          # пары, несколько частей
python scripts/cutout.py img/obj_frame.png public/obj/frame.png --multi --noholes  # не вырезать «окна»
```
Скрипт печатает размер после обрезки — впиши его в `src/cast.ts` (`w`, `h` или `ar` = h/w) и добавь ключ
в `POSE_READY` / `OBJ_READY`. Проверь вырезку: сложи PNG на синий фон и посмотри края (серой каймы нет,
дырки между рукой и телом прозрачные, тонкие детали не съедены).

Для размещения героя на коврике или у стола измерь картинку (numpy: строки, где начинается коврик,
верх головы, ширина ступней) и поставь `x`, `FEET`, `SCALE` по цифрам, а не на глаз.
