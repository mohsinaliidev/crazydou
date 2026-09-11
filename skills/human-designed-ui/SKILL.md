# Crazydou Human-Designed UI Skill

## Purpose

Ensure Crazydou looks like a deliberately designed professional software
product and never like a generic AI-generated SaaS template.

This skill is mandatory for all frontend and UI work.

## Core rule

Do not solve UI problems by adding more cards, gradients, rounded boxes,
glows, decorative illustrations, or whitespace.

Every element must have a product reason.

## Avoid generic AI-dashboard patterns

Never default to:

- giant gradient hero text inside authenticated dashboards
- purple gradients everywhere
- glowing borders around every card
- excessive glassmorphism
- random blobs or background orbs
- emoji icons
- giant rounded cards for simple data
- excessive border radius
- meaningless charts
- fake percentages simply to fill the screen
- card-inside-card-inside-card layouts
- excessive empty whitespace
- every section having a title + subtitle + three cards
- identical dashboards across different product areas
- unnecessary animations
- floating decorative AI symbols
- generic "AI Powered" labels everywhere

## Design philosophy

Crazydou should feel closer to a mature professional tool.

Prioritize:

- information hierarchy
- strong grid
- compact professional spacing
- useful controls
- contextual actions
- tables where tables are appropriate
- panels where configuration is needed
- tabs for related views
- sheets/drawers for secondary tasks
- restrained surfaces
- clear typography
- subtle borders
- predictable interaction
- keyboard accessibility
- meaningful empty states
- functional status indicators

## Layout rule

Before creating a card ask:

"Does this information really need a card?"

If not, use:

- list
- table
- inline group
- panel
- toolbar
- section
- simple typography

## Visual density

Crazydou is a professional work platform.

Desktop should be information-dense but readable.

Do not artificially enlarge controls to make a dashboard look modern.

## Border radius

Use a restrained radius system.

Small controls:
6–8px

Panels:
8–12px

Avoid 20–30px rounding unless there is a specific design reason.

## Color

Most surfaces remain neutral.

Purple/indigo/blue indicate:

- primary action
- selection
- active AI state
- workflow execution
- Crazydou brand

Do not make every surface purple.

## Shadows

Use shadows sparingly.

Prefer borders and surface contrast.

## Motion

Motion should explain state.

Good examples:

- drawer transition
- node running state
- sidebar collapse
- selected node
- command palette
- bottom sheet

Bad examples:

- floating icons
- bouncing cards
- permanent gradients moving
- decorative particles

## Product-specific interfaces

SEO Studio should feel like an SEO work tool.

Developer Studio should feel technical.

Marketing Studio should feel operational.

Workflow Builder should prioritize canvas interaction.

Admin should feel administrative.

Do not reuse the exact same dashboard composition everywhere.

## Reference screenshots

When screenshots exist in docs/references/ui/:

study interaction and information hierarchy.

Do not copy colors, branding, exact cards, or component styling.

Extract UX principles rather than copying visuals.

## Final visual review

Before considering any screen complete check:

1. Could this be mistaken for a generic AI-generated dashboard?
2. Are there unnecessary cards?
3. Is the hierarchy obvious in 3 seconds?
4. Is the primary action clear?
5. Are controls positioned where users expect them?
6. Is information unnecessarily duplicated?
7. Is spacing consistent?
8. Does this page visually match its actual job?
9. Does it work at mobile sizes?
10. Is every animation useful?

If the answer fails, revise the screen.
