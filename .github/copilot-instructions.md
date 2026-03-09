# Copilot Instructions for Character Creation Panel

## Project Overview
Medieval tavern-themed character creation panel with frontend UI and PHP backend integration. Single-page application managing character naming, class selection, and complete character generation with timeout-resilient API communication. Stormhaven game hub with professional glassmorphism UI design.

## Architecture & Key Flows

### Frontend Stack
- **HTML**: Semantic structure in [index.html](../index.html) with character cards grid, modal overlays (naming, class selection, confirmation)
- **CSS**: [styles.css](../styles.css) - Cinzel font for medieval aesthetic, glassmorphism effects, golden accent colors (#d4af37), smooth page transitions, responsive flex layouts, blur(15px) backdrop filters
- **JavaScript**: [script.js](../script.js) - 1015 lines, manages global state (`characterNameInput`, `currentCharacterClass`), modal transitions, backend communication
- **Tech Stack**: Vanilla JavaScript/CSS/HTML only - no build tools, frameworks, or npm dependencies

### Backend Structure
- **PHP API**: [api-example.php](../api-example.php) - Full implementation (not just example)
- **Database**: [database-schema.sql](../database-schema.sql) - MySQL tables for characters, audit trails, config
- **Direct File Path**: Deploy as `api.php` in web root, accessed at `http://localhost/api.php`
- **Endpoints** (via single API_URL with action parameter):
  - `action: save_character_name` - Validate name (2-20 chars), store in DB
  - `action: save_class_selection` - Validate class (ARCHER/SWORDSMAN/MAGE)
  - `action: create_character` - Final character creation with all attributes
  - `action: get_character` - Retrieve character data by ID

### Data Flow
1. User clicks "✨ New Character" → `transitionToPage()` opens naming modal
2. User enters name, presses Enter → `saveCharacterName()` stores globally, sends to backend
3. **Timeout handling**: 5-second AbortController timeout on fetch - gracefully fails and continues UI flow
4. Class selection modal auto-opens → `selectClass()` sends class choice
5. Confirm modal → `acceptFate()` finalizes character creation
6. Begin screen with character info → `openStormhavenScreen()` game entry

### Stormhaven Game Hub
- Professional glassmorphism UI with `backdrop-filter: blur(15px)` on all cards and sidebar
- Dynamic 2x2 interaction card grid (Tavern, Market, Forge, Guild Hall) with hover animations
- Sidebar character profile with stat bars (HP, Mana, XP) using linear gradients
- ENTER buttons hidden by default; appear with smooth translateY(20px) animation on card hover

## Critical Developer Workflows

### Testing the Full Flow
Follow [TEST_FLOW.md](../TEST_FLOW.md):
1. Open index.html in browser, open DevTools (F12)
2. Click "✨ New Character" button
3. Type name → Enter → Wait ~5s for timeout (backend unavailable) → auto-transition to class selection
4. Select class → Class selection → Confirmation message
5. **Key**: Application continues gracefully if backend unavailable (demo mode)

### Backend Setup
Reference [BACKEND_SETUP.md](../BACKEND_SETUP.md) for:
- Exact JSON payload formats for each endpoint
- Expected response structures
- Database schema in [database-schema.sql](../database-schema.sql)
- Direct file path deployment: copy `api.php` to web root
- CORS headers already included in api.php

## Project-Specific Patterns & Conventions

### Global State Management
- Store character data in top-level variables (lines 1-6 in script.js)
- Update global state during user actions: `characterNameInput = name`, `currentCharacterClass = class`
- **Not Redux/state framework** - direct global assignment pattern

### Modal Transitions & Page Management
- Use `transitionToPage(pageName)` function for screen changes
- Page elements have `display: none/block` (not removed from DOM)
- Overlay animation: `.page-transition` element with CSS animations
- Each modal reuses same overlay div, just swaps visibility

### Backend Communication Resilience
- **Always use AbortController with 5-second timeout** on fetch calls (pattern: lines 90-98 in script.js)
- Catch errors and return `{ success: true, error: msg, demo: true }` to allow UI to continue
- Log all requests/responses with emoji prefixes (📤, ✅, ⚠️) for debugging
- No Promise.all() - sequential modal flows ensure user intent clarity

### Validation Rules
- **Character names**: 2-20 characters, trimmed, htmlspecialchars() on PHP side
- **Classes**: Exactly 3 options (ARCHER/SWORDSMAN/MAGE), validated against whitelist
- **Frontend validation**: Check in JS before sending to backend
- **Backend validation**: Defensive validation regardless of frontend

### UI/UX Conventions
- Notification system: `showNotification(message, duration)` (lines 15-50 script.js) - creates/reuses fixed-position element
- Console logging with emoji prefixes (📝, 🌐, 🔄) aids debugging without verbose logging
- Cinzel font for headers, sans-serif for UI text
- Golden accents (#d4af37) on interactive elements and badges

## Integration Points & External Dependencies

### No External Libraries
- Vanilla JavaScript/HTML/CSS only
- No framework dependencies (jQuery, React, Vue)
- Fetch API for HTTP (no axios, no jQuery.ajax)

### Fonts
- Google Fonts: Cinzel (serif, medieval) for titles/headers
- Link in index.html head (line 8)

### Backend Integration
- PHP endpoint at `http://localhost/api.php` (configurable via `API_URL` variable, line 12 script.js)
- Expects JSON payloads with `action` property to route requests
- Database connects via PDO with configuration in api.php (lines 25-31)
- No multi-language support in production - comments are Turkish, code is English

### Known Limitations
- No user authentication
- No persistent character storage (demo data only)
- Comments written in Turkish, production code in English

## Debugging & Common Issues

### Variable Naming Conflict
- Fixed in TEST_FLOW.md: `characterNameInput` (global string) vs `characterNameInputElement` (DOM element)
- Always use element suffix for DOM references

### Timeout Behavior
- 5-second timeout triggers AbortController abort → fetch fails → caught as error → demo mode enabled
- Expected behavior - not a bug, allows testing without backend

### Page Transitions Not Working
- Check that CSS animation `page-transition` class has proper `.fade-in` keyframes
- Ensure modal `display` property changes (not visibility - affects layout)

### Stormhaven Button Animation
- Card buttons (ENTER) use `opacity: 0; transform: translateY(20px)` initially
- On `.interaction-card:hover .card-btn`, buttons transition to `opacity: 1; transform: translateY(0)`
- Transition time is 0.3s ease - smooth slide-up from bottom
- If buttons don't appear on hover, check z-index values (button z-index: 3)
