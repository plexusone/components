# Accessibility

**Policy: align to the standard, own the API, defer library leverage.**

## Align to the standard (WAI-ARIA APG), not a vendor

Accessibility comes from **roles, keyboard interaction, and focus management** — codified
by the W3C [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/).
Every good design system (Radix, Adobe Spectrum, Carbon, Material) is *an implementation
of the APG*. We align to the **APG itself**, so we get correct, expected behavior without
coupling to anyone's library — the same "build on open standards, not frameworks" principle
we apply everywhere else.

## Every component declares its APG pattern

Each contract's `accessibility` block carries **`ariaPattern`**:

- **Interactive widget** → the APG pattern it implements (e.g. `Dialog`, `Tabs`, `Menu`,
  `Combobox`), with its required roles, keyboard interaction, and focus management.
- **Non-interactive / presentational** → declared as such, using a text alternative
  instead of a widget pattern (`role="img"` / `role="group"` + `aria-label`).

This makes "which APG pattern does this follow?" a **required step** when adding any
component (see [Creating a Component](creating-components.md)), and the gallery surfaces it.

## Rules

- **Own the API.** Align *behavior* to the APG — never reshape our data-driven, contract-first
  API to mirror a vendor's prop shapes. A11y lives in roles/keyboard/focus, not prop names.
- **Never color-only.** Any meaning carried by a role or status color must **also** be text
  (e.g. `identity-badge` renders the status word, not just the pip).
- **Presentational components** (today's set, most of the deck): `role="img"`/`group` + a
  concise `aria-label` or adjacent prose; not in the tab order.
- **Interactive components** (future): implement the APG pattern's roles, keyboard map, and
  focus management in full — this is the expensive part, and it's the reason to be deliberate.

## Defer library leverage — we don't need it now

We do **not** adopt a third-party accessibility library today.

- The richest headless a11y libraries (React Aria, Radix, Headless UI) are **React-coupled**;
  pulling them into a framework-agnostic Web Component library would fight the whole
  standards-based choice.
- Our components are overwhelmingly **presentational**, where the a11y surface is small and
  we own it comfortably by following the APG directly.

When a genuinely hard **interactive** widget eventually arises (a real dialog, combobox, or
menu), decide **per widget**: adopt a *Web-Component-native* primitive and skin it, or port
the behavior guided by the APG. None is on the roadmap, so this is a "when it arises" call.

## Summary

| | |
|---|---|
| Align to | **WAI-ARIA APG** (the standard) — not a vendor system |
| Declared in | each contract's `accessibility.ariaPattern` |
| API | **ours** — align behavior to APG, not prop shapes |
| Color | never the only carrier of meaning |
| Library leverage | **deferred** — none needed now; per-widget decision later |
