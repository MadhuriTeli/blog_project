# UI Context

## Theme

Dark-only visual language for Postly: a calm, editorial community journal presented as a dark technical workspace. Use near-black page backgrounds, layered charcoal surfaces, subtle borders, high-contrast text, and a restrained lime accent for primary actions and active states. Do not introduce a light theme.

## Colors

Define and use CSS custom properties from `frontend/src/styles/global.css`; do not add literal color values to component styles.

| Role | CSS Variable | Value |
|---|---|---|
| Page background | `--bg-base` | `#0b0f12` |
| Surface | `--bg-surface` | `#12191e` |
| Elevated surface | `--bg-elevated` | `#192229` |
| Primary text | `--text-primary` | `#e7edf0` |
| Muted text | `--text-muted` | `#91a0a8` |
| Primary accent | `--accent-primary` | `#c5f36b` |
| Border | `--border-default` | `#29363e` |
| Error | `--state-error` | `#ff7770` |
| Success | `--state-success` | `#8fda9a` |

## Typography

| Role | Font | Variable |
|---|---|---|
| UI text | DM Sans with system fallback | `--font-sans` |
| Code / metadata | DM Mono with monospace fallback | `--font-mono` |

Use sans-serif typography throughout the interface. Reserve the mono face for labels, metadata, and compact technical details.

## Border Radius

- Inline / small UI: `var(--radius-sm)` (6px)
- Cards / panels: `var(--radius-card)` (12px)
- Modals / overlays: `var(--radius-modal)` (16px)

## Component Library

React + TypeScript with hand-authored CSS in `frontend/src/styles/global.css`; Lucide React for stroke-based icons. The project does not currently use Tailwind or shadcn/ui, so do not add either without an explicit migration request.

## Layout Patterns

- Navbar: sticky top bar with a bottom border and centered max-width content.
- Main content: centered responsive column/grid with generous spacing.
- Editorial hero: dark full-width introduction with clear primary and secondary actions.
- Cards and forms: layered surface, subtle border, consistent radius, and clear focus states.
- Responsive navigation: collapse links behind a mobile menu on narrow screens.

## Icons

Use Lucide React stroke icons. Inline icons: `h-4 w-4` equivalent (16px); button/navigation icons: 16–20px. Avoid filled icon sets and decorative emoji.
