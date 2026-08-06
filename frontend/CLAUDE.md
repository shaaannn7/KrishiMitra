# KrishiMitra Development Guidelines

## Golden UI & Architecture Rules
1. **Dark Forest Aesthetic**: Base background `#0A0F0D`, card surfaces `#0F1510`, inputs `#141B15`.
2. **Emerald Accent**: Primary accent color is `#10B981` (Emerald).
3. **No Hardcoded Hex Colors**: Use defined theme tokens and utility classes (`#F0EDE8` primary text, `#9BA89D` secondary text).
4. **Logical Spacing**: Use `ps-*`, `pe-*`, `ms-*`, `me-*` instead of physical `pl-*`, `pr-*`, `ml-*`, `mr-*`.
5. **Tailwind v4 Sizing**: Use `size-N` instead of `w-N h-N`.
6. **Class Composition**: Always use `cn(...)` for `className` props.
7. **Accessibility**: Minimum 44px touch targets on interactive controls.
8. **States**: Always include loading skeletons and empty state fallbacks for data surfaces.

@AGENTS.md
