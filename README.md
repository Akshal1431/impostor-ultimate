# Impostor

A fast, minimal one-phone party game where everyone gets a secret word — except one player.

**No app required. No accounts. No internet during gameplay. Just pass the phone around and find the fake.**

---

## About

Impostor is a social deduction party game designed specifically for playing with a group using **one phone**.

There are two game modes:

### Classic

Everyone receives the same secret word.

One player is secretly told:

> You are the Impostor.

The players then discuss the word and try to figure out who the Impostor is.

### Different Word

Everyone receives a word — except one player, who receives a **different but related word**.

Nobody is explicitly told that they are the Impostor.

Players have to figure out who received the different word.

---

## How to Play

1. Choose the number of players.
2. Select a game mode.
3. Choose whether the Impostor should receive a hint.
4. Select the topics you want to use.
5. Press **Play**.
6. Pass the phone to Player 1.
7. Player 1 taps the card to reveal their secret.
8. They tap again to hide it.
9. Pass the phone to the next player.
10. Continue until everyone has seen their secret.
11. The game reveals the Impostor at the end.
12. Discuss, accuse, and find the fake.

The entire game is designed around keeping everyone's secret hidden while using only one device.

---

## Features

- One-phone multiplayer
- Classic Impostor mode
- Different Word mode
- Optional Impostor hints
- Player count selection
- Topic/category selection
- Large built-in word database
- Related word pairs for Different Word mode
- Randomized word selection
- Recently-used word avoidance
- Offline-first gameplay
- No accounts
- No backend required
- No API required during gameplay
- Responsive mobile-first interface
- Smooth 3D card reveal animation
- Installable as a PWA
- Works on mobile and desktop browsers

---

## Offline-First

Impostor is designed to work without an internet connection after the application has been loaded.

The word database and game logic are stored locally, so gameplay does not depend on:

- APIs
- Servers
- Online databases
- AI services
- Network requests

A service worker is included to cache the application for offline use.

This makes the game suitable for situations where there is little or no internet access.

---

## Topics

Players can choose which categories are included in a game.

All topics are selected by default, but individual categories can be enabled or disabled.

The word database is organized into categories so that games can be tailored to the group.

Examples include:

- Animals
- Food
- Places
- Technology
- Sports
- Nature
- Vehicles
- Objects
- Entertainment
- Science
- School
- Travel
- Music
- Hobbies
- Professions
- Household
- Clothing

---

## Tech Stack

Impostor is intentionally lightweight.

- HTML
- CSS
- Vanilla JavaScript
- Local JavaScript word database
- Service Worker
- Web App Manifest
- Progressive Web App (PWA)

There is no backend required for the game itself.

---

## Project Structure

```text
impostor/
├── index.html
├── styles.css
├── app.js
├── words.js
├── manifest.json
├── sw.js
├── logo.png
├── favicon.png
├── icon-192.png
├── icon-512.png
└── README.md
```

---

## PWA

The project includes the components required for installation as a Progressive Web App:

- Web App Manifest
- App icons
- Service worker
- Offline caching
- Standalone display mode

This allows the game to behave more like a native application when installed on supported devices.

---

## Design Philosophy

The goal of Impostor is not to overload the player with menus and features.

The interface is intentionally:

- Minimal
- Fast
- Mobile-first
- Easy to understand
- Designed for groups
- Focused on the game rather than the UI

The gameplay screen intentionally keeps the focus on the central card and the current player's secret.

---

## Privacy

Impostor does not require an account.

The game does not need a backend to function.

Gameplay data and the word database are handled locally in the browser.

---

## Contributing

Contributions and improvements are welcome.

If you find a bug or have an idea for improving the game, feel free to open an issue or submit a pull request.

Some areas that could be improved include:

- Adding more high-quality words
- Adding new categories
- Adding new game modes
- Improving accessibility
- Improving animations
- Improving offline/PWA support
- Fixing bugs and edge cases

---

## Roadmap

Potential future improvements:

- [ ] More word categories
- [ ] Larger related-word database
- [ ] Additional game modes
- [ ] Custom word lists
- [ ] Better game statistics
- [ ] More accessibility options
- [ ] More PWA improvements
- [ ] Native Android release

---

## License

This project is currently not licensed for redistribution.

If you want to use, modify, or redistribute the project, please check the repository's license information first.

---

## Credits

Built as a lightweight alternative to complicated and cluttered online Impostor party games.

**One phone. One game. Who is the fake?**
