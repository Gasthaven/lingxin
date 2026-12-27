# Lingxin stylesheet architecture

The stylesheet entry point is `main.css`. Its import order is part of the cascade contract:

1. `base.css` — resets, shared layout primitives, theme tokens and foundational defaults.
2. `shell.css` — sidebar, top bar, navigation and product-wide visual skin.
3. `components.css` — page- and feature-level component styling.
4. `responsive.css` — viewport-specific adaptations and final breakpoint overrides.

Some selectors intentionally appear in more than one layer. A selector may receive structural layout in `base.css`, visual skin in `shell.css` or `components.css`, and viewport adjustments in `responsive.css`. These are cascade extensions, not necessarily duplicate declarations. Preserve the import order and do not flatten these layers without visual regression testing.

`npm run test:css` checks duplicate declarations in equivalent selector and at-rule scopes, verifies theme-token blocks, and confirms that every class or ID selector still has a reference in the current HTML/JavaScript source.

When removing a page or component, remove its CSS selectors in the same change. Responsive-only or theme-only overrides should remain when the base component is still in use.
