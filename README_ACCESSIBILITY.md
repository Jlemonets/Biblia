# Accessibility Module (React + TypeScript + Zustand)

This workspace includes a self-contained accessibility module that:
- Persists user preferences to `localStorage` (Zustand `persist`).
- Applies preferences as CSS variables and `<html>` data attributes.
- Exposes a desktop floating button and a mobile hamburger-menu item.

## What was added

- Store: `src/stores/useAccessibilityStore.ts`
- Provider: `src/providers/AccessibilityProvider.tsx`
- UI:
  - `src/components/accessibility/AccessibilityToggle.tsx`
  - `src/components/accessibility/AccessibilityPanel.tsx`
- CSS: `src/styles/accessibility.css` (imported from `src/styles/index.css`)

## Feature set

### Boolean features (13)

1. `highContrast`
2. `reduceMotion`
3. `dyslexiaFont`
4. `enlargeText`
5. `increaseLineHeight`
6. `increaseLetterSpacing`
7. `underlineLinks`
8. `highlightLinks`
9. `highlightFocus`
10. `hideImages`
11. `invertColors`
12. `grayscale`
13. `readingGuide`

### Non-boolean

- `textAlignment`: `'left' | 'center' | 'right' | 'justify'`
- `saturation`: `'low' | 'normal' | 'high'`

## How it works

### Provider-driven DOM updates

`AccessibilityProvider` writes:
- CSS variables to `document.documentElement.style` (e.g. `--a11y-font-size-multiplier`).
- Selector-friendly `<html>` attributes (e.g. `data-a11y-high-contrast="true"`).

This keeps component code clean and avoids per-component prop wiring.

### Screen reader announcements

Preference changes set a transient `lastAnnouncement` string in the store.
`AccessibilityProvider` renders a single `aria-live="polite"` region to announce changes.

### "Hide images" replacement text

Pure CSS cannot render pseudo-elements on `<img>`, so the module uses a wrapper pattern:

- Put `data-alt="Meaningful description"` on a wrapper element (e.g. a `div` around an image, or a visual-only block).
- When `hideImages` is enabled, the wrapper shows `::after { content: attr(data-alt) }`.

Example wrapper:

```tsx
<div data-alt="Cover: The Hobbit">
  <img src="..." alt="" aria-hidden="true" />
</div>
```

## Usage

The app is already wired:
- Provider wraps the app in `src/App.tsx`.
- Desktop floating entry point is rendered in `src/App.tsx`.
- Mobile entry point is rendered in the hamburger menu in `src/components/templates/AppShell.tsx`.

## Test plan (manual)

### Lighthouse

1. Run `npm run build`
2. Run `npm run preview`
3. Open Chrome DevTools → Lighthouse → run **Accessibility** audit
4. Target: **100**

### Keyboard

- Tab to the floating "Accessibility" button and open with Enter/Space
- Verify Tab stays inside the panel (focus trap)
- Toggle switches with Space
- Close with Esc

### Screen reader

- NVDA/JAWS/VoiceOver: open the panel and toggle a few options
- Confirm polite announcements occur
- Confirm dialog is labeled "Accessibility settings"

### Visual checks

- High contrast: verify readable text, strong focus ring
- Reduce motion: verify animations/transitions stop
- Hide images: verify `data-alt` replacement text appears where used
