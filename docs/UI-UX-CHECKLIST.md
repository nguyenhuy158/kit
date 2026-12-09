# UI/UX and front-end checklist

Two outside references, one short list for our pages. Use the list in a pull request
that adds or changes a page. Tick each line or write why it does not apply.

## References

| Reference | What it gives | How to use it |
| --- | --- | --- |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (MIT) | An AI skill with design rules: styles, palettes, type pairs, UX and stack guidelines, a design system generator | A person installs it (needs Python 3; steps in its README, "Installation"). An agent never installs it and asks instead. Then ask for a design system or a UI review |
| [Front-End Checklist](https://github.com/thedaviddias/Front-End-Checklist) | Rules by priority (Critical, High, Medium, Low) for HTML, CSS, JavaScript, performance, accessibility, SEO, security, images, privacy | Browse [frontendchecklist.io](https://frontendchecklist.io), or let an agent read the rules through [mcp.frontendchecklist.io](https://mcp.frontendchecklist.io) |

The lists are long. Do the Critical and High rules below on every page. Open the
reference for the rest.

## Document

- [ ] HTML5 doctype, `<meta charset="utf-8">` first in `<head>`, `lang` on `<html>`.
- [ ] Viewport meta tag is set. It does not block zoom (no `user-scalable=no`, no
      `maximum-scale=1`).
- [ ] One `<title>`, a description, a canonical link, Open Graph and Twitter tags with
      an image and its alt text.
- [ ] A favicon. Scripts load with `defer`, `async` or `type="module"`.
- [ ] IDs are unique. Landmarks are used: `<header>`, `<main>`, `<footer>`, `<nav>`.
- [ ] A custom 404 page.

## Accessibility

- [ ] A skip link to `<main>` is the first focusable element.
- [ ] Every image has an alt text, or `alt=""` when it only decorates.
- [ ] Focus is always visible. Everything works with the keyboard.
- [ ] Touch targets are at least 44 by 44 px. Text contrast is at least 4.5 to 1.
- [ ] Meaning never depends on color alone.
- [ ] Animation respects `prefers-reduced-motion`. A page that must animate always
      says so in its `AGENTS.md`.
- [ ] Text reflows at narrow widths and 200 percent zoom, with no clipping.

## Performance

- [ ] Images have `width` and `height`. Images below the fold use `loading="lazy"`.
- [ ] Image files are sized for the largest tile they fill at 2x. A soft photo is a
      size bug, not a CSS bug.
- [ ] Web fonts use `display=swap`.
- [ ] A slow image shows a skeleton, not an empty box.
- [ ] Caching is deliberate. If a page sends `no-store`, `AGENTS.md` says why.

## Security

- [ ] The response sets `X-Content-Type-Options: nosniff`, a `Referrer-Policy` and a
      `Content-Security-Policy` with `frame-ancestors`.
- [ ] External scripts and styles are pinned or carry Subresource Integrity. Prefer
      vendoring a file over a CDN script.

## Deviations

A rule you break on purpose goes in the repo `AGENTS.md` with the reason and who
decided, so the next review does not report it again.
