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

Web + product research (Nextdoor civic green, CrowdFix trust blue, Socialectric “Calm Clinic” teal, CoopEverything cooperative green) points to a **deep teal primary** for trust/care, with amber for urgency and red only for emergency/destructive.

Avoided (repo / product rules): purple SaaS, cream+terracotta+serif cluster, dark-mode-first.

---

## Color Palette

| Role | Hex | CSS Variable | Use |
|------|-----|--------------|-----|
| Primary | `#0B6E69` | `--color-primary` | CTAs, brand, trusted actions |
| Primary hover | `#095F5A` | `--color-primary-hover` | Pressed/hover primary |
| On Primary | `#FFFFFF` | `--color-on-primary` | Text/icons on primary |
| Secondary | `#0F766E` | `--color-secondary` | Secondary actions, links |
| On Secondary | `#FFFFFF` | `--color-on-secondary` | |
| Accent | `#2563EB` | `--color-accent` | Info, map/event accents |
| On Accent | `#FFFFFF` | `--color-on-accent` | |
| Background | `#F2F8F7` | `--color-background` | App canvas (cool, not cream) |
| Foreground | `#0F2E2C` | `--color-foreground` | Body text |
| Card | `#FFFFFF` | `--color-card` | Surfaces |
| Card Foreground | `#0F2E2C` | `--color-card-foreground` | |
| Muted | `#E7F0EE` | `--color-muted` | Chips, subtle fills |
| Muted Foreground | `#475569` | `--color-muted-foreground` | Meta, timestamps |
| Border | `#D5E3E0` | `--color-border` | Dividers, inputs |
| Urgent | `#D97706` | `--color-urgent` | High-urgency help requests |
| On Urgent | `#FFFFFF` | `--color-on-urgent` | |
| Success | `#16A34A` | `--color-success` | Resolved / verified |
| On Success | `#FFFFFF` | `--color-on-success` | |
| Destructive / Emergency | `#DC2626` | `--color-destructive` | Errors, 999, report |
| On Destructive | `#FFFFFF` | `--color-on-destructive` | |
| Ring | `#0B6E69` | `--color-ring` | Focus rings |

**Contrast targets:** body text ≥ 4.5:1 on background; primary button label white on `#0B6E69` ≥ AA.

---

## Typography

- **Display / UI:** Plus Jakarta Sans (expressive, not Inter/Geist default)
- **Body / Bangla-capable companion:** Noto Sans Bengali (fall back for bn) + Plus Jakarta Sans for Latin
- **Avoid:** Cormorant/Crimson scholarly serif pair from the SOS match; Inter/Roboto/Arial/system as brand fonts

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
