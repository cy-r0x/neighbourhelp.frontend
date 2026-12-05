# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** NeighbourHelp  
**Updated:** 2026-12-05  
**Category:** Community mutual aid + local safety (not emergency-SOS-first)  
**Style:** Accessible & Ethical · light-first · mobile-first

---

## Reasoning (override note)

ui-ux-pro-max first matched **Emergency SOS** (red/pink) because of “safety” keywords. That is wrong as the **brand** primary: NeighbourHelp is community help first; **999 / emergency is a reserved semantic**, not the brand identity.

Brand direction locked to the auth reference screenshot: **vivid blue primary** + **Inter**.

---

## Color Palette

| Role | Hex | CSS Variable | Use |
|------|-----|--------------|-----|
| Primary | `#3B4FFE` | `--color-primary` | CTAs, brand, trusted actions |
| Primary hover | `#2F3FE0` | `--color-primary-hover` | Pressed/hover primary |
| On Primary | `#FFFFFF` | `--color-on-primary` | Text/icons on primary |
| Secondary | `#5160FF` | `--color-secondary` | Secondary actions, links |
| On Secondary | `#FFFFFF` | `--color-on-secondary` | |
| Accent | `#3B4FFE` | `--color-accent` | Info accents |
| On Accent | `#FFFFFF` | `--color-on-accent` | |
| Background | `#F4F5F7` | `--color-background` | App canvas |
| Foreground | `#111827` | `--color-foreground` | Body text |
| Card | `#FFFFFF` | `--color-card` | Surfaces |
| Card Foreground | `#111827` | `--color-card-foreground` | |
| Muted | `#EEF0F6` | `--color-muted` | Chips, subtle fills |
| Muted Foreground | `#6B7280` | `--color-muted-foreground` | Meta, timestamps |
| Border | `#E5E7EB` | `--color-border` | Dividers, inputs |
| Urgent | `#D97706` | `--color-urgent` | High-urgency help requests |
| On Urgent | `#FFFFFF` | `--color-on-urgent` | |
| Success | `#16A34A` | `--color-success` | Resolved / verified |
| On Success | `#FFFFFF` | `--color-on-success` | |
| Destructive / Emergency | `#DC2626` | `--color-destructive` | Errors, 999, report |
| On Destructive | `#FFFFFF` | `--color-on-destructive` | |
| Ring | `#3B4FFE` | `--color-ring` | Focus rings |

**Contrast targets:** body text ≥ 4.5:1 on background; primary button label white on `#3B4FFE` ≥ AA.

---

## Typography

- **Display / UI:** Inter (matches auth reference)
- **Bangla companion:** Noto Sans Bengali

---

## Spacing

| Token | Value |
|-------|-------|
| `--space-xs` | `4px` |
| `--space-sm` | `8px` |
| `--space-md` | `16px` |
| `--space-lg` | `24px` |
| `--space-xl` | `32px` |
| `--space-2xl` | `48px` |
| `--space-3xl` | `64px` |

---

## Motion

- Transitions 150–300ms ease-out
- Respect `prefers-reduced-motion`
- Touch targets ≥ 44×44px
- Visible focus rings (3–4px using `--color-ring`)

---

## Anti-patterns

- Red as everyday brand primary
- Purple gradients / glow SaaS look
- Cream paper + terracotta + display serif
- Color-only status (always pair with text/icon)
- Emoji as icons (use Lucide/Heroicons)
- Dark-mode-first for v1

---

## Pre-delivery checklist

- [ ] `cursor-pointer` on clickable elements
- [ ] Hover + focus states
- [ ] Contrast AA
- [ ] Reduced motion
- [ ] Responsive: 375 / 768 / 1024 / 1440
