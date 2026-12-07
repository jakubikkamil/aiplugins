---
name: ui-accessibility
description: Company look and accessibility rules (WCAG 2.2 AA) for internal app screens - layout, forms, tables, buttons, messages, colours, mobile use and plain-language text. Use whenever creating or changing any page, form, table, dialog, menu or message in a company app.
---

# UI and accessibility

Internal apps must be usable by every colleague, including people using a keyboard, a screen reader,
zoom or a phone. That means WCAG 2.2 level AA, which the EU Accessibility Act and most company policies
expect. The template's layout, colours and `Button` component already meet it; keep using them.

## Layout and look
- Use the template layout (header with app name and user, `main` max width). One clear page title (`h1`) per page.
- **Company look: dark blue.** Use colours only through the theme tokens in `src/app/globals.css`, never
  hex values in components:
  | Token | Colour | Use |
  |---|---|---|
  | `navy` | #0B2545 | header and footer background (white text) |
  | `brand` | #13315C | primary buttons, links, page-title accent |
  | `accent` | #1D4E89 | hover and highlight |
  | `surface` | #F5F7FA | page background |
  | `muted` | #4A5568 | secondary text |
  | `danger` | #B42318 | errors and destructive actions |
  | `focus` | #3B82F6 | keyboard focus ring |
- **Logo**: the "KJ" monogram, `<Logo />` from `src/components/logo.tsx` (`variant="light"` on dark blue,
  `variant="dark"` on white). It is already in the header, on the sign-in page and as the browser icon
  (`src/app/icon.svg`). Do not redraw, recolour or stretch it.
- Components live in `src/components/ui/`. Reuse `Button`. When another standard component is needed
  (dialog, select, tabs), add the shadcn/ui version (`npx shadcn@latest add <name>`) instead of hand-building it,
  because those are accessible by default.
- Mobile first: pages must work at 320 px wide. Tables scroll horizontally inside `overflow-x-auto`,
  or become stacked cards on small screens.
- Keep it simple: one main task per page, the primary action is a `default` button, destructive actions use
  `variant="danger"` and ask for confirmation.

## Accessibility rules (MUST)
1. **Every input has a visible `<label htmlFor>`**. Placeholders are not labels.
2. **Errors next to the field**, linked with `aria-describedby`, in plain words ("Pick a day").
   Success or status messages go in an `aria-live="polite"` region.
3. **Keyboard**: everything clickable is a `<button>` or `<a href>`, never a `div` with `onClick`.
   Focus stays visible (template CSS); dialogs trap focus and close with Escape.
4. **Icon-only buttons have `aria-label`** ("Delete entry for 2026-12-01").
5. **Tables** have `<th scope="col">` headers and a `<caption>` (it can be `sr-only`).
6. **Contrast** at least 4.5:1 for text. Never use colour alone to show meaning (add text or an icon).
7. **Target size** at least 24×24 px (the template buttons are 40 px high).
8. **Language**: `<html lang>` is set. If the app is not in English, change it and write all text in that language.
9. **Images**: meaningful ones have `alt` text; decorative ones have `alt=""`.

## Words on screen
- Plain language, short sentences, the user's vocabulary from SPEC.md, not technical terms.
- Buttons say what happens: "Save hours", not "Submit".
- Empty states explain what to do: "No hours recorded yet. Add your first day above."
- Dates and numbers in the user's format (`toLocaleDateString`).

## Done when
- [ ] Every page has an `h1`, works with keyboard only, and works at 320 px width
- [ ] Every input labelled; errors shown next to fields; status messages announced
- [ ] `npm run lint` is clean (it includes accessibility rules from `eslint-config-next`)
- [ ] Text is plain and consistent with SPEC.md vocabulary
