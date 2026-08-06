# KrishiMitra Design System Specification & Handoff Playbook

This document serves as the UI/UX design specifications, tokens, and component architecture guidelines for **KrishiMitra** (🌱 From Seed to Success).

---

## 1. Core Visual Philosophy
KrishiMitra blends Google Material 3 spacing hierarchies with the minimalist structural discipline of Vercel and Linear, adjusted specifically for Indian farmers using mobile devices in diverse outdoor lighting conditions.
- **Tone**: Professional, trustworthy, clean, and highly scannable.
- **Accent Color Usage**: Neon Emerald (`#10B981`) is used **exclusively** to draw attention to interactive CTAs, successful telemetry status, and active navigation states. No large solid green background blocks.

---

## 2. Design Tokens (JSON-Compatible Variables)

```json
{
  "color": {
    "bg": "#0A0F0D",
    "surface-1": "#0F1510",
    "surface-2": "#141B15",
    "surface-3": "#1A2219",
    "border-subtle": "rgba(255, 255, 255, 0.06)",
    "border-default": "rgba(255, 255, 255, 0.09)",
    "border-strong": "rgba(255, 255, 255, 0.14)",
    "fg-primary": "#F0EDE8",
    "fg-muted": "#9BA89D",
    "fg-placeholder": "#5C6B5F",
    "primary": "#10B981",
    "primary-hover": "#0EA572",
    "primary-subtle": "rgba(16, 185, 129, 0.08)",
    "primary-border": "rgba(16, 185, 129, 0.20)",
    "alerts": {
      "info": "#0EA5E9",
      "warning": "#F59E0B",
      "danger": "#EF4444"
    }
  },
  "spacing": {
    "touch-target-min": "44px",
    "gap-sm": "8px",
    "gap-md": "16px",
    "gap-lg": "24px"
  },
  "radius": {
    "input": "12px",
    "card": "16px",
    "pill": "9999px"
  }
}
```

---

## 3. Component Design & Anatomy

### A. Form Inputs
- **Base Surface**: `#141B15`
- **Default Border**: `border-white/[0.09]`
- **Active Focus**: `border-emerald-500/40` with `ring-1 ring-emerald-500/20`
- **State Behavior**: Hovering increases border opacity to `[0.18]`. Focus transitions are strictly `duration-200` to prevent visual jumpiness.

### B. Standard Buttons
- **Primary CTA**: Solid Neon Emerald (`#10B981`) text on hover (`#0EA572`), applying `active:scale-[0.97]` spring transition to provide haptic feedback on touch.
- **Ghost/Secondary CTA**: Transparent fill with `border-white/[0.09]`, hover increases border to `border-white/[0.18]` and transitions text from `fg-muted` to `fg-primary`.

### C. Bottom Mobile Navigation
- **Floating Pill/Halo**: The AI Assistant center button floats explicitly, styled with `bg-gradient-to-tr from-[#10B981] to-[#059669]`.
- **Aria Annotations**: Active navigation tab has `aria-selected="true"`. Non-selected states use `aria-selected="false"`.

---

## 4. Accessibility Checklist (WCAG 2.1 AA Compliance)
- [x] **Min Contrast (4.5:1)**: Text elements (`#F0EDE8` primary, `#9BA89D` muted) maintain contrast ratios exceeding 4.8:1 against the dark `#0A0F0D` background.
- [x] **Aria Labels**: Every icon-only close button, alert dismissal, profile toggle, or action uses an explicit `aria-label` attribute.
- [x] **Input Association**: Every text or numeric field is linked explicitly to its label via `id` & `htmlFor`.
- [x] **Screen-Reader Announcements**: Validation errors contain `role="alert"`, and ticking countdowns use `role="status"`.
- [x] **Reduced Motion**: Transition scales, tickers, and radial glows respect `prefers-reduced-motion: reduce` by pausing loops and reducing motion transforms to simple opacity fades.

---

## 5. PWA Native Touch Guidelines
- **Hit Targets**: All interactive elements (menu items, buttons, checkboxes) are a minimum of `48px` high and `48px` wide (WCAG 2.2 target size guidelines) to prevent miss-taps.
- **Haptic Hints**: Card selections and form submits trigger standard haptic-feel spring downscales (`scale-[0.97]`).
- **Dynamic Content**: Numeric stats and Mandi commodity prices utilize `tabular-nums` formatting to prevent layout shifts as values change.
