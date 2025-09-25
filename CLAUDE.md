# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**GoldMiningH5Game** is a complete HTML5-based idle mining game built with vanilla JavaScript, HTML, and CSS. This is a Chinese-language game that simulates a gold mining experience with progression mechanics, achievements, and upgrade systems.

## Project Structure

The project consists of only 3 files with no build system:
- `index.html` - Main game interface with embedded audio assets
- `game.js` - Core game logic and GoldMiningGame class (~500 lines)
- `styles.css` - Game styling with animations and responsive design

## Running the Game

No build process required. Simply open `index.html` in a web browser or serve it using a local development server:

```bash
# Option 1: Direct file opening
# Double-click index.html

# Option 2: Local server (recommended for audio)
python -m http.server 8000
# Then visit http://localhost:8000
```

## Game Architecture

### Core Game Class: `GoldMiningGame`
Located in `game.js`, this class manages the entire game state and functionality:

**Key Properties:**
- `gold`, `level`, `experience` - Player progression stats
- `upgrades` - Three upgrade types: pickaxe, miner, efficiency
- `achievements` - Achievement system with unlock conditions
- `autoMining` - Toggle for automatic mining functionality
- `stats` - Game statistics tracking

**Core Methods:**
- `mine()` - Main mining logic with cooldown and calculations
- `buyUpgrade()` - Upgrade purchasing with exponential cost scaling
- `generateGoldVeins()` - Dynamic gold vein generation with weighted probabilities
- `saveGame()/loadGame()` - LocalStorage persistence
- `checkAchievements()` - Achievement system logic

### Game Mechanics

**Mining System:**
- Click-based mining with cooldown timer
- 6 gold types with weighted probabilities: 💎🪨💰🏆⭐💍
- Auto-mining capability with toggle
- Mining efficiency affected by upgrade levels

**Upgrade System:**
- Pickaxe upgrades reduce mining cooldown
- Miner upgrades increase mining efficiency
- Efficiency upgrades boost gold output
- Exponential cost scaling: `baseCost * (multiplier ^ currentLevel)`

**Achievement System:**
- Three achievements: "初次挖矿", "黄金收集者", "矿场大亨"
- Automatic unlocking based on game state
- Gold rewards for achievement unlocks

## UI Structure

The HTML is structured into main sections:
- **Game Header** - Gold display and level information
- **Game Area** - Mining area with animated character and gold veins
- **Shop Section** - Upgrade purchase interface
- **Achievements Section** - Achievement display and tracking

## Styling Features

- **Responsive Design** - Mobile-first approach with breakpoints
- **Animations** - Mining character, floating effects, achievement unlocks
- **Visual Theme** - Gold/brown mining color scheme
- **Touch Support** - Mobile-friendly controls

## Data Persistence

Game state is automatically saved to LocalStorage including:
- Player stats (gold, level, experience)
- Upgrade levels and costs
- Achievement unlock status
- Game statistics
- Export/import functionality for save files

## Technical Notes

- **No Dependencies** - Pure vanilla JavaScript implementation
- **Embedded Assets** - Audio files are base64-encoded in HTML
- **LocalStorage Only** - No external database or backend required
- **Chinese Language** - All UI text is in Chinese
- **Mobile Optimized** - Touch controls and responsive design

## Development Considerations

When modifying this codebase:
- The game is self-contained with no build process
- All game logic is centralized in the GoldMiningGame class
- UI updates are handled through dedicated updateUI() methods
- Save/load system handles complete game state persistence
- Audio uses base64 encoding for self-contained deployment