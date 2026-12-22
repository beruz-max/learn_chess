# CHESSVERSE — Startup MVP

**O'rgan. O'yla. O'yna. Ustasi bo'l.**

O'zbek tilidagi shaxmat o'rganish va AI o'yin platformasi (frontend MVP).

## Mahsulot g'oyasi

| Muammo | Yechim |
|--------|--------|
| Shaxmat o'rganish materiallari tarqoq | Bitta akademiya + interaktiv doska |
| AI o'yin uchun ilova/og'ir sayt | Brauzerda offline minimax AI |
| Motivatsiya yo'qoladi | Kunlik topishmoq, XP, seriya, yutuqlar |
| Monetizatsiya | Freemium: Bepul + Pro (49 000 so'm/oy demo) |

## Ishga tushirish

```bash
cd chessverse
npx serve .
```

`http://localhost:3000` — **file://** ishlatmang.

## Asosiy yo'llar

| URL | Vazifa |
|-----|--------|
| `/` | Landing + onboarding |
| `/pages/oyna.html` | AI o'yin (asosiy loop) |
| `/pages/organish.html` | Akademiya |
| `/pages/topishmoq.html` | Topishmoq / daily |
| `/pages/narxlar.html` | Freemium tariflar |
| `/pages/profil.html` | Progress + yutuqlar |
| `/pages/sozlamalar.html` | Eksport/import/reset |
| `/pages/tahlil.html` | FEN tahlil |
| `/pages/mahalliy.html` | 2 o'yinchi |

## Freemium

- **Bepul:** AI beginner/easy/intermediate, darslar, topishmoq
- **Pro (demo):** advanced/expert, barcha mavzular — lokal ochiladi, to'lov backend yo'q

## Stack

HTML5 · CSS3 · Vanilla JS (ES modules) · chess.js · localStorage

## Keyingi bosqich (startup roadmap)

1. Backend auth + cloud sync
2. Click/Payme to'lov
3. Online matchmaking (WebSocket)
4. Stockfish server-side analysis
5. Mobile PWA

## Versiya

`1.0.0-mvp` · 2026
