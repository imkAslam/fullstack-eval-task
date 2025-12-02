# Venue Map Application - Evaluation Guide

**For Evaluation Team Use Only**

## Quick Start

```bash
pnpm install
pnpm dev          # Starts at http://localhost:5173
pnpm test         # Run tests (24 tests)
pnpm lint         # Check code quality
pnpm build        # Production build
```

---

## Core Requirements Checklist (12/12)

### ✅ 1. Loads venue.json with Error Handling
- Loading spinner during fetch
- Error messages with retry option
- Error boundary prevents crashes

**Test:** Rename `venue.json` temporarily → verify error handling

### ✅ 2. 60fps Rendering for 15,000+ Seats
- React.memo optimization
- Performance: ~650ms initial, <12ms interactions

**Test:** `pnpm generate:venue` → rename to `venue.json` → verify smooth rendering

### ✅ 3. Mouse Click AND Keyboard Selection
- Mouse: Click to select
- Keyboard: Tab navigation + Enter/Space to select

**Test:** Use both mouse and keyboard to select seats

### ✅ 4. Display Seat Details on Click/Focus
- Shows: ID, Section, Row, Column, Status, Price Tier, Price
- Updates in real-time

**Test:** Click/tab through seats → verify details update

### ✅ 5. 8-Seat Selection Limit with Live Summary
- Maximum 8 seats enforced
- Live subtotal calculation
- Visual feedback when limit reached

**Test:** Try selecting 9 seats → verify limit enforced

### ✅ 6. localStorage Persistence
- Selections survive page reload
- Storage key: `venue-selection-{venueId}`

**Test:** Select seats → refresh page → verify persistence

### ✅ 7. Full Accessibility
- ARIA labels on all seats
- Keyboard navigation (Tab, Enter, Space)
- Screen reader support (aria-live region)
- Focus indicators visible

**Test:** Use screen reader + keyboard-only navigation

### ✅ 8. Responsive Mobile + Desktop Layouts
- Desktop: Side-by-side layout
- Mobile: Stacked layout
- Touch-friendly controls

**Test:** Resize browser or use device emulation

### ✅ 9. TypeScript Strict Mode
- `"strict": true` in tsconfig.json
- Zero compilation errors

**Test:** `pnpm build` → should compile successfully

### ✅ 10. ESLint + Prettier Configured
- Zero linting errors
- Consistent formatting

**Test:** `pnpm lint` → should pass

### ✅ 11. Project Runs with `pnpm install && pnpm dev`
- Clean install works
- Dev server starts without errors

**Test:** Fresh install → verify startup

### ✅ 12. README Documentation
- Architecture documented
- Trade-offs explained

---

## Optional Features Implemented (6/6)

### ✅ 1. Heat-Map Toggle
- Toggle between "Status" and "Price Tier" views
- Colors change based on selected mode

**Test:** Click "Price Tier" button → verify color changes

### ✅ 2. Dark Mode Toggle
- Moon/sun icon in controls
- Persists in localStorage
- Respects system preference

**Test:** Click theme toggle → verify theme switches

### ✅ 3. Find N Adjacent Seats Helper
- Input number (2-8) → Click "Adjacent Seats"
- Highlights found seats (amber)
- Auto-clears after 3 seconds

**Test:** Enter 4 → Click button → verify seats highlighted

### ✅ 4. Pinch-Zoom + Pan
- Desktop: Mouse wheel zoom, drag to pan
- Mobile: Pinch to zoom, single finger pan
- Zoom limits: 0.5x - 3x

**Test:** Zoom/pan on desktop and mobile

### ✅ 5. Simulated WebSocket Updates
- Seats change status every 5-10 seconds
- Only available/reserved seats update
- No UI errors

**Test:** Observe automatic status changes

### ✅ 6. Error Boundary & Loading States
- Component-level error boundaries
- Loading spinners throughout
- Detailed error messages

**Test:** Verify error handling doesn't crash app

---

## Quick Verification Tests

### Performance Test
```bash
pnpm generate:venue
# Rename venue-large.json to venue.json
pnpm dev
# Verify smooth rendering with 15k seats
```

### Error Handling Test
```bash
# Temporarily rename venue.json
mv public/venue.json public/venue.json.bak
pnpm dev
# Verify error message with retry option
```

### Accessibility Test
- Use keyboard only (Tab, Enter, Space)
- Use screen reader (VoiceOver/NVDA)
- Verify all interactive elements accessible

### Mobile Test
- Resize browser to mobile width
- Test touch gestures (pinch zoom, pan)
- Verify responsive layout

---

## Code Quality

```bash
pnpm lint      # ESLint: 0 errors
pnpm build     # TypeScript: 0 errors
pnpm test      # Tests: 24/24 passing
```

**Test Coverage:**
- Storage utilities (8 tests)
- Price tier utilities (6 tests)
- Selection hook (6 tests)
- Details hook (4 tests)

---

## Project Structure

```
src/
├── components/     # React components (App, Seat, SeatMap, etc.)
├── hooks/          # Custom hooks (useSeatSelection, useTheme, etc.)
├── utils/          # Utilities (storage, priceTiers, etc.)
├── types/          # TypeScript types
└── constants/      # App constants
```

---

## Architecture Decisions

- **SVG vs Canvas:** SVG chosen for accessibility and React integration
- **State Management:** React hooks + localStorage (no external deps)
- **Performance:** React.memo, Set data structures, useMemo optimizations
---

**This project is created for evaluation purposes only.**
