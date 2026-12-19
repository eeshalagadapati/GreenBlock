# Design System Specification — GreenBlock

**Direction:** _Premium Sustainability Technology Platform_ — calm, crisp, high-contrast civic utility paired with a distinctive carbon-shell & electric-lime brand signature carried forward from the initial GreenBlock prototype.

All tokens are defined in [`apps/web/src/styles/tokens.css`](../apps/web/src/styles/tokens.css) and mapped into Tailwind CSS v4 via [`apps/web/src/app/globals.css`](../apps/web/src/app/globals.css).

---

## 1. Color System

### Brand & Structural Surfaces

| Token                 | Hex / Value | Usage                                                    |
| --------------------- | ----------- | -------------------------------------------------------- |
| `--gb-canvas`         | `#dfee91`   | Outer viewport frame framing the application shell       |
| `--gb-shell`          | `#0d0f10`   | Primary carbon navigation shell & secondary dark buttons |
| `--gb-surface`        | `#f6f7f5`   | Alabaster workspace canvas inside the shell              |
| `--gb-surface-card`   | `#ffffff`   | Elevated cards, form controls, dialogs                   |
| `--gb-surface-subtle` | `#eff1ec`   | Muted panels, skeletons, neutral chips                   |

### Ink & Contrast Hierarchy

| Token                    | Hex / Value | Contrast Role                                                             |
| ------------------------ | ----------- | ------------------------------------------------------------------------- |
| `--gb-ink`               | `#111314`   | Primary headings, body text on light surfaces                             |
| `--gb-ink-secondary`     | `#373c39`   | Secondary labels and badges                                               |
| `--gb-ink-muted`         | `#5a605d`   | Helper captions, timestamps, subtitles (WCAG AA on `#f6f7f5` / `#ffffff`) |
| `--gb-ink-on-dark`       | `#f7f8f6`   | Active text on `--gb-shell`                                               |
| `--gb-ink-muted-on-dark` | `#a5aba8`   | Inactive navigation labels on `--gb-shell`                                |

### Brand Actions & Accents

| Token                | Hex / Value | Usage                                                                                   |
| -------------------- | ----------- | --------------------------------------------------------------------------------------- |
| `--gb-primary`       | `#1f6b24`   | Primary action buttons, focus rings on light surfaces (`#ffffff` text = 6.7:1 contrast) |
| `--gb-primary-hover` | `#18561c`   | Primary button hover state                                                              |
| `--gb-lime`          | `#d2ef63`   | Brand highlight cards, dark-shell focus rings, accent CTAs (paired with `#111314` ink)  |

### Complaint Lifecycle Status Palette

Each of the 6 lifecycle stages has dedicated background, border, and foreground tokens so badges remain legible without relying on color alone (always paired with a dot indicator and text label):

- **Reported:** `#f1f2ef` bg / `#d5d8d0` border / `#373c39` ink
- **Acknowledged:** `#eef5fb` bg / `#bfd9ef` border / `#174f7d` ink
- **In Progress:** `#fef7e6` bg / `#f3d79b` border / `#7d4e00` ink
- **Resolution Submitted:** `#f4effb` bg / `#d8c7f3` border / `#4f2c84` ink
- **Resolved:** `#ecf7ed` bg / `#b8e1bd` border / `#165b26` ink
- **Closed:** `#e8ece7` bg / `#c5ccc4` border / `#2c332e` ink

---

## 2. Typography & Font Hierarchy

- **Primary Sans:** `Plus Jakarta Sans` (`--font-plus-jakarta-sans`) — clean geometric humanist readability.
- **Monospace:** `JetBrains Mono` (`--font-jetbrains-mono`) — complaint IDs (`GB-2026-000142`), GPS coordinates, timestamps.

| Role                   | Size / Line-Height                     | Weight    | Tracking   |
| ---------------------- | -------------------------------------- | --------- | ---------- |
| Page Title (`h1`)      | `1.5rem–2rem` (`24–32px`) / `1.15`     | `700`     | `-0.03em`  |
| Section Heading (`h2`) | `1.125rem–1.25rem` (`18–20px`) / `1.3` | `700`     | `-0.02em`  |
| Card Title (`h3`)      | `1rem` (`16px`) / `1.35`               | `700`     | `-0.015em` |
| Body Default           | `0.875rem` (`14px`) / `1.5`            | `400–500` | `0`        |
| Caption / Helper       | `0.75rem` (`12px`) / `1.4`             | `500`     | `0`        |
| Code / Reference ID    | `0.75rem` (`12px`)                     | `600`     | `0`        |

---

## 3. Spacing, Radii & Shadows

- **Spacing:** 4px base grid (`0.25rem` increments). Standard card padding `20px–24px` (`p-5 sm:p-6`), page section gap `24px` (`space-y-6`).
- **Radii:**
  - `--gb-radius-sm`: `8px`
  - `--gb-radius-md`: `12px` (inputs, skeletons)
  - `--gb-radius-lg`: `16px`
  - `--gb-radius-xl`: `22px` (cards, feedback banners)
  - `--gb-radius-shell`: `32px` (outer carbon shell)
  - `--gb-radius-pill`: `9999px` (buttons, badges, nav items)
- **Shadows:** Prefer 1px hairline borders (`--gb-border`) paired with subtle `--gb-shadow-xs` (`0 1px 2px rgba(17,19,20,0.04)`). Reserve `--gb-shadow-md` for modal dialogs and `--gb-shadow-shell` for the main frame.

---

## 4. Reusable Component & Feedback Patterns

Implemented in `apps/web/src/components/`:

- **Navigation Shell (`layout/app-shell.tsx`):** Responsive carbon sidebar (`lg:w-[244px]`) collapsing to a compact grid header on mobile/tablet, framing an alabaster workspace.
- **Buttons (`ui/button.tsx`):** `primary`, `accent`, `secondary`, `outline`, `ghost`, `destructive`; `sm | md | lg | icon`; built-in `isLoading` spinner + `aria-busy`.
- **Inputs (`ui/input.tsx`):** `Input`, `Textarea`, `Label` with `44px` minimum touch target height, `aria-invalid` error styling, and accessible focus rings.
- **Cards (`ui/card.tsx`):** Consistent surface container (`Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`).
- **Badges (`ui/badge.tsx`):** `Badge` and `IssueStatusBadge` mapping directly to `@greenblock/shared` `IssueStatus`.
- **Dialogs (`ui/dialog.tsx`):** Radix UI `Dialog` with backdrop blur, keyboard escape, and accessible close control.
- **Iconography (`icons/brand-icons.tsx` + `lucide-react`):** 1.5–2px stroke `lucide-react` icons paired with the custom `LeafMarkIcon`.
- **Standard Feedback States (`ui/state-feedback.tsx`):**
  - **Loading:** `LoadingPanel` & `Skeleton` (`role="status"`)
  - **Empty:** `EmptyState` (dashed surface container, icon, concise explanation, optional CTA)
  - **Error:** `ErrorState` (`role="alert"` danger banner with retry action)
  - **Success:** `SuccessBanner` (`role="status"` confirmation banner with monospace complaint reference code)

---

## 5. Responsive Breakpoints & Motion Principles

- **Breakpoints (Tailwind defaults):** `sm` (`640px`), `md` (`768px`), `lg` (`1024px` — switches shell to side-by-side sidebar + workspace), `xl` (`1280px`), `2xl` (`1536px`, capped by `max-w-[1440px]`).
- **Motion (`motion/motion-primitives.tsx`):**
  - Wrapped globally in `<MotionConfig reducedMotion="user">`.
  - CSS `@media (prefers-reduced-motion: reduce)` disables animations/transitions.
  - Standard easing `[0.22, 1, 0.36, 1]`, duration `150ms–220ms`, subtle `6px` vertical entrance only—never decorative loops or distracting bounces.
