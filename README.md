# La Chasse au Trésor - Erika's Birthday Scavenger Hunt

A beautiful, immersive scavenger hunt web application for Erika's birthday. This mobile-first experience guides 8 players through physical and digital challenges culminating in the discovery of a special gift.

## Features

- 🎤 Voice login with speech recognition (French)
- 👥 Real-time lobby synchronization
- 🎲 Random team drawing ceremony
- 🔥💨💧🌍 Four elemental team challenges
- 🤝 Cross-team collaboration puzzles
- ⭐ Constellation-based final puzzle
- 🎁 Emotional gift reveal

## Tech Stack

- **React** + Vite
- **Firebase Realtime Database** for synchronization
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Router** for navigation

## Setup

### 1. Clone and Install

```bash
npm install
```

### 2. Configure Firebase

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Realtime Database**
3. Set database rules for development:
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```
4. Copy `.env.example` to `.env` and fill in your Firebase credentials:

```bash
cp .env.example .env
```

### 3. Run Development Server

```bash
npm run dev
```

### 4. Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Make sure to add your environment variables in the Vercel dashboard.

## Game Flow

1. **Entry** - Players record their name via voice or manual input
2. **Lobby** - Wait for all 8 players to join
3. **Ceremony** - Random team assignment (Fire, Air, Water, Earth)
4. **Phase 1** - Element-specific puzzles leading to QR codes
5. **Phase 2** - Cross-team collaboration with hidden words
6. **Phase 3** - Individual star riddles forming a final word
7. **Finale** - Collective discovery of the treasure

## Physical Setup

Before the game:
1. Hide QR codes for Phase 1 at locations:
   - Fire: Near heater/radiator
   - Air: Behind curtain
   - Water: In bathtub
   - Earth: Under rug

2. Hide word papers for Phase 2:
   - Fire: On pillow (BRAISE)
   - Air: In fridge (TOURBILLON)
   - Water: In toilets (ATLANTIQUE)
   - Earth: Under rug (STRATOSPHÈRE)

3. Hide letters for Phase 3 at 8 locations:
   - Book: É
   - Flower: V
   - Oven: I
   - TV: D
   - Wardrobe: E
   - Car trunk: N
   - Mailbox: C
   - Drawer: E

4. Hide the gift under the bed

## Generate QR Codes

QR codes should link to:
- `/phase-2/fire` - Fire team QR
- `/phase-2/air` - Air team QR
- `/phase-2/water` - Water team QR
- `/phase-2/earth` - Earth team QR

## License

Private project for personal use.

