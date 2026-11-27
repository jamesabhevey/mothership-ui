# Mothership UI for React

React implementation of the Mothership UI Figma library.

Every colour, space, radius, border width and type step is read from the Figma
variable collections (Semantic / Dimension / Typography) rather than eyeballed,
and the component APIs follow the property names on the Figma component sets.

## Who owns this

YLD owns Mothership UI. James Hevey maintains it, on his own.

Requests and bugs go through GitHub issues. There is no promised turnaround and
no team behind it. That is the honest position rather than a disclaimer, so
nobody adopts it expecting support that does not exist. If it becomes something
several teams depend on, it needs resourcing properly, and that is a
conversation rather than an assumption.

Published to GitHub Packages, private to the `yldio` organisation. The Storybook
is public: the design is not secret, the package is simply not offered to
strangers.

## Install

The package is private to `yldio`, so npm needs to be told where to look for it
and who you are. Once per machine, in `~/.npmrc`:

```
@yldio:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=YOUR_GITHUB_TOKEN
```

The token is a GitHub personal access token with the `read:packages` scope, and
it needs to belong to an account in the `yldio` organisation. Build servers use
the same two lines, with the token from their secrets rather than a file in
`$HOME`. Projects that would rather keep the registry line in version control
can put the first line in the repository's own `.npmrc` and leave only the token
in `$HOME`.

```bash
npm install @yldio/mothership-ui
```

```tsx
import { Button, Card } from '@yldio/mothership-ui'
import '@yldio/mothership-ui/styles.css'
```

That is the whole setup. **No Tailwind required**: the package ships its own
compiled stylesheet, 35KB, 6KB over the wire, covering every component. React 18
or 19 is a peer dependency, so you keep your own copy.

Already on Tailwind v4 and want the tokens in your own markup? Import the token
source instead of, or alongside, the compiled sheet:

```css
@import '@yldio/mothership-ui/tokens.css';
```

Dark mode is one attribute, `<html data-theme="dark">`. See **Colour modes**
below.

Everything is documented, with live examples, at
[the Storybook](https://jamesabhevey.github.io/mothership-ui/).

## Working on the library itself

```bash
npm install
npm run storybook     # the component explorer, the main way to work
npm run build         # build the publishable package into dist/
npm run check         # the contract checks, after a build-storybook
npm test              # axe over every story, in light and dark
```

## Releasing

Releases are **semver**, cut by pushing a tag:

```bash
npm version minor && git push --follow-tags
```

That runs [.github/workflows/publish.yml](.github/workflows/publish.yml), which
re-runs the type-check, the accessibility suite and all the contract checks,
builds the package and publishes it. It refuses if the tag and `package.json`
disagree.

Nothing to configure and no token to add: GitHub Packages accepts the
`GITHUB_TOKEN` minted for each workflow run, which already has permission to
publish to this repository's own organisation.

Tag-driven rather than automatic on every push, deliberately: once a version is
published it is permanent and somebody's lockfile points at it, so cutting one
should be a decision rather than a side effect of merging.

## Storybook

`npm run storybook` serves on <http://localhost:6006>. Published on every push
to `main`: <https://jamesabhevey.github.io/mothership-ui/>

The sidebar opens with three flat pages, then three sections.

- **Welcome**: what the system is, where to go next, and what it is opinionated
  about.
- **Get started**: how to install it, the font setup, and the conventions that
  catch people out.
- **Catalog**: every component with a live preview, searchable, each linking to
  its page.

All three are single-story files with autodocs off, which is what makes them
render as plain links rather than collapsible groups.

Links between pages go through `storyHref` in [src/docs/parts.tsx](src/docs/parts.tsx),
which builds a **relative** URL. A root-absolute `/?path=…` appears to work in
development at the domain root and 404s on the deployed site, which is served
from a subdirectory.

The three sections:

- **Foundations**: Colour, Typography, Spacing & Sizing, and Radius, Border &
  Elevation. Reference pages for the token layer.
- **Assets**: Iconography, holding `Icon` (the component and its controls) and
  Glyphs (the full set), named apart so neither page is just "Iconography"; and
  `Illustration`, a picture in a box of a fixed shape.
- **Components**: Form Elements, Content Presentation, Navigation and Blocks,
  one page per component with a story per variant. Order within each group is
  set explicitly in `preview.ts`, matching the Figma library rather than falling
  back to alphabetical.

The sidebar brand is the logo mark plus the title at 18px, 12px apart, styled in
[.storybook/manager-head.html](.storybook/manager-head.html). The mark is a
`background-image` rather than an `<img>`, so a missing file leaves the title
readable instead of showing a broken-image icon. It declares two layers
(`mothership-logo.svg` then `mothership-logo.png`) so whichever of the two sits
in `public/` is the one that paints. The same file is the browser tab icon.

Storybook's own controls use neutral hover and pressed colours rather than its
defaults, which are the brand at 14% opacity for hover and a hardcoded `#dbecff`
for pressed. Both are replaced with `color/border/subtle` and
`color/border/default`, one step apart, so the section collapse buttons, the
settings cog, the toolbar icons, Show code, Copy code and the args-table
controls all behave the same. The manager rules live in `manager-head.html`; the
docs pages render in the preview iframe, which the manager theme cannot reach,
so [.storybook/preview-head.html](.storybook/preview-head.html) covers those
separately. Both are scoped tightly enough to leave the library's own
components alone: on a Button docs page the rules match 29 chrome controls and
none of the 13 Buttons.

Foundations and Assets pages use the same layout and type as the generated
Component docs pages use 64px vertical and 40px horizontal padding, content
capped at 960px and centred, and `h1` at 32/36/700, measured off a docs page rather than
guessed, so every section reads as one document. Those are Storybook's docs
typography, not Mothership type tokens; the nearest tokens are `type/heading/lg`
(28/36) and `type/body/sm` (14/20). The content width departs from Storybook's
1000px default, so `preview-head.html` narrows the generated docs container to
960px as well and the sections stay aligned.

These pages **resolve their values live** from the CSS custom properties
via `getComputedStyle` rather than restating them ([src/docs/parts.tsx](src/docs/parts.tsx)).
Change a token and those pages follow. They document
what the tokens are right now and cannot drift out of date.

Stories live beside the component they document (`Button.tsx` /
`Button.stories.tsx`) in CSF3 format. Autodocs is enabled globally by
`tags: ['autodocs']` in [.storybook/preview.ts](.storybook/preview.ts) rather
than per file, so every component gets a docs page without repeating the tag.
Those pages are generated from the component's own doc comment and prop types,
the guidance carried over from the Figma descriptions is the documentation.
Foundations pages opt out with `tags: ['!autodocs']`, since the page is the doc.

### Theming Storybook itself

Storybook's own chrome uses the library's tokens: brand purple for selection
and controls, the grey ramp for surfaces and text, Inter throughout.

The manager is a separate React app from the preview iframe, so it cannot read
the `@theme` block. [.storybook/theme.ts](.storybook/theme.ts) hands the same
values over as literals, annotated with the token each one comes from. That
theme is applied in two places: `manager.ts` for the chrome, and
`parameters.docs.theme` in `preview.ts` for the autodocs pages, which render
inside the preview iframe.

Inter is loaded twice for the same reason, through `@fontsource` imports in
`preview.ts` for stories, and via `@font-face` in
[.storybook/manager-head.html](.storybook/manager-head.html) for the chrome.
The four weights live in `public/fonts` (96KB) rather than mapping the whole
`@fontsource` package (4.4MB across 252 files), and are referenced relatively
so the built site works under the `/mothership-ui/` path Pages serves it from.

`preview.ts` imports Inter in the four weights the type scale uses, then
`src/styles/index.css`, which pulls in the generated token layer. Without that
import components render unstyled. Storybook reuses the project's
`vite.config.ts`, so the Tailwind v4 plugin that compiles the `@theme` block
runs in the Storybook pipeline too. There is no second Tailwind config to keep
in sync.

Most components have one story per variant. AppBar, PageHeader, NavShell,
CardGrid, EmptyState, FormSection, SettingsRowGroup, Menu and Modal have a
single story each. `npm run build-storybook` outputs a static site to
`storybook-static/`.

## What's here

Grouped as the Figma library groups them:

| Group | Components |
| --- | --- |
| Form Elements | `Button`, `IconButton`, `FieldLabel`, `FieldHelperText`, `TextField`, `Checkbox`, `Select`, `Radio`, `Switch` |
| Content Presentation | `Badge`, `Avatar`, `Card`, `ListItem`, `Banner`, `Tooltip`, `Modal`, `Divider`, `Spinner` |
| Navigation | `Tabs`, `Tab`, `AppBar`, `Menu`, `MenuItem` |
| Blocks | `PageHeader`, `FormSection`, `SettingsRowGroup`, `EmptyState`, `CardGrid`, `NavShell` |

`Icon` sits under the top-level **Assets** root alongside Iconography, not under
Components.

`FieldLabel` and `FieldHelperText` sit under a **Field Text** folder, and `Tab`
and `MenuItem` under their parent, mirroring the Figma pages that hold them.
**Blocks** covers the composed components, the ones built out of the others,
and takes its name from the Figma page of the same name.

Storybook renders all of them, which doubles as the visual reference.

## Component guidance

Every component page opens with a sentence on when to use it, then a **Usage**
tab holding Do and Do not side by side. The content is in
[src/docs/guidance.tsx](src/docs/guidance.tsx), keyed on the last segment of
the story title, and rendered by [src/docs/DocsPage.tsx](src/docs/DocsPage.tsx),
which replaces Storybook's default page template.

A rule can carry a rendering of itself: on a Do the right thing, on a Do not
the wrong thing, drawn so the fault is visible rather than captioned. They are
live components rather than screenshots, so they follow the tokens and both
colour modes with nothing to keep in step, and each one is `inert`, because an
illustration of a rule is not a working control and a page of them would
otherwise fill the tab order with dead buttons.

Not every rule has one. Focus order, an accessible name, a keyboard model and
a semantic choice all look identical on screen, and a picture that cannot show
the difference teaches the reader to stop looking at the pictures.

The tabs are the library's own Tabs and Tab, so the documentation is built out
of the thing it documents. Those are presentational: they render the tablist
and the buttons and nothing else, which their own guidance says. The panel and
the ids tying it to its tab are in DocsPage. Worth watching: Tab's guidance
says two to five peer sections, and there is currently one, so either a second
tab earns its place or this goes back to being a plain heading.

Nothing in it is new. Every line was already stated in the component's own doc
comment, or, for Button and Icon Button, in the Docs frame on their Figma page.
This restructures that into something scannable rather than inventing design
positions the system has not taken. Where a component's guidance is thin, its
section is thin, and that is the useful part: it marks where the thinking has
not been written down. Icon is the clearest example, with one line.

The doc comments are left alone. They are what shows on hover in an editor,
which is a different reader at a different moment, so the page deliberately
does not render Storybook's Description block on top of the guidance built
from it. The two say the same things in different shapes and are kept in step
by hand.

Two things about the rendering are worth knowing before changing it. Tailwind
v4 emits utilities inside `@layer utilities`, and a layered rule loses to an
unlayered one however specific it is, so Storybook's unlayered prose rules beat
the utilities on anything inside the block; the unlayered counterpart is in
`preview-head.html`, keyed on `ms-guidance`. And Storybook's `Unstyled` block
renders its own wrapper and does not forward `className`, so the block's
classes go on a div inside it.

## Tokens

The token layer lives in `tokens/tokens.json` and is generated into
`src/styles/tokens.css` as a Tailwind v4 `@theme` block. The Figma variable name
maps straight onto the CSS custom property:

| Figma | CSS | Tailwind |
| --- | --- | --- |
| `color/action/primary/default` | `--color-action-primary-default` | `bg-action-primary-default` |
| `color/text/secondary` | `--color-text-secondary` | `text-text-secondary` |
| `radius/md` | `--radius-md` | `rounded-md` |
| `type/label/md` | `--text-label-md` | `text-label-md` |
| `elevation/md` | `--shadow-elevation-md` | `shadow-elevation-md` |

Spacing is the one deliberate exception. Figma's `space/N` tokens are
pixel-named and every step already lands on Tailwind's 4px grid, so components
use stock utilities (`p-4` *is* `space/16`) and the raw `--space-*` variables
are published in `:root` for anyone cross-checking against the file or
consuming the tokens outside Tailwind.

To retheme, change the values in `tokens/tokens.json` and run `npm run tokens`.
Nothing in the library hard-codes a hex.

## Keeping in sync with Figma

### Design tokens

`tokens/tokens.json` is the source of truth. Its keys are the Figma variable
paths, so `action/primary/default` in the colour section is Figma's
`color/action/primary/default`.

```bash
npm run tokens        # regenerate both stylesheets from tokens.json
npm run tokens:drift  # compare Figma against the code, both modes (needs credentials)
npm run tokens:modes  # print every token's light and dark value from Figma
```

`src/styles/tokens.css` and `public/manager-tokens.css` are generated. Never
edit either by hand: change `tokens.json` and regenerate. When this was introduced the compiled CSS was
checked byte for byte against the previous hand-written stylesheet: identical,
so the change carried no visual risk.

There are two mechanisms, because Figma's plan tiers force the issue.

### Drift check: active, runs weekly

[.github/workflows/token-drift.yml](.github/workflows/token-drift.yml) runs every
Monday and on demand. It compares **every colour token in both modes** against
Figma. On a difference it updates the token, regenerates both stylesheets,
type-checks, builds and opens a pull request. Nothing lands unreviewed.

Values are read by name from the Foundations / Colour page, where each token has
a Light and a Dark swatch pinned to its mode, the same reader
`npm run tokens:modes` uses, in
[scripts/lib/figma-colour-modes.mjs](scripts/lib/figma-colour-modes.mjs), so the
two can never disagree about how a value is read. The frame is located by name
rather than node id: an id looks stable until somebody rebuilds the page, at
which point it silently stops resolving.

Coverage is all 55 colour tokens across both modes, with every difference named.
It also reports tokens present in Figma but not the code, and the reverse. Those
are never applied automatically. A new token needs a name, a place on the
Colour page and a decision about what it is for, none of which belongs to a
scheduled job.

If the palette cannot be read at all, the page renamed or the swatch groups
restructured, the check fails loudly and changes nothing. A palette that cannot
be read is not the same as a palette that agrees, and the difference matters
when this runs unattended.

**Colours only, deliberately.** Colour is the only collection with modes and the
only one this page exposes. Numbers are left out because small integers recur
everywhere in a Figma file: an earlier version tried to match them and paired
`radius/sm` with a 4px auto-layout gap and `size/control/min-target` with an
unrelated 44px gap, either of which would have raised a false alarm the moment a
gap changed.

**It also checks the other direction:** whether the components are still painted
from that palette. Any solid fill or stroke in a mapped component whose value is
not a token in either mode was typed in by hand, and is reported with the layers
painting it. That question is asked by value rather than by name, which is what
keeps it unambiguous: it never has to work out which of seven `#ffffff` tokens
a colour is, only whether the colour is in the system at all.

Nothing can auto-fix a hard-coded colour: it needs a layer bound to a variable
in Figma, or a new token. No pull request would carry it, so a finding turns the
Monday run red instead, with the value and the layers listed in the log and the
artifact.

Figma's own component-set boundary, the dashed `#9747ff` outline it draws
around a set in the editor, is skipped. It is on the set node rather than on
any artwork, and it was the first thing this reported when it went live.

<details>
<summary>What this replaced, and why</summary>

The first version of this check had to work without being able to read variable
names at all, so it recorded the colours components were painted, via a
generated probe table of `nodeId#property` entries, and watched for those to
change. It worked, with two limits built in. It could only check the mode the
artwork happened to be in, which meant light only. And it could not attribute a
change when several tokens shared a value: seven tokens are `#ffffff`, so a
change there came out as "one of these seven" and needed a person to resolve.
Its coverage was 25 probes over 52 of the then 53 tokens, of which 13 could be
applied automatically.

Reading by name has neither limit, needs no calibration step and no probe table,
and cannot be broken by a node id changing. The probe table and the workflow's
calibrate mode are gone.

</details>

The workflow also has a **diagnose** mode, which prints HTTP status codes and
secret lengths, never values, for when credentials misbehave.

### Variables sync: dormant, needs Enterprise

[.github/workflows/token-sync.yml](.github/workflows/token-sync.yml) reads the
variables REST API, which returns the variable definitions rather than inferring
values from usage. That is the better source: it would cover spacing, sizing and
typography as well as colour, with no probes and no ambiguity.

It is limited to Enterprise plans and this organisation is on Org, so the
endpoint returns 403. Confirmed by running it against a valid token: the file
endpoints return 200 while `/variables/local` returns 403. The schedule is
commented out so it does not collect a weekly failure; uncomment it if the plan
ever changes, and everything else is already in place.

One caveat that applies to that path too: typography variables are reported
rather than written, because Figma stores size, line height and tracking
separately while the code pairs them into one step, not a one-to-one mapping,
so it stays a human decision.

### Code Connect

All 29 components, `Illustration`, and all 26 icons are mapped, so inspecting a
component in Figma's Dev Mode shows the real code component and links to its
source.
[code-connect/mappings.json](code-connect/mappings.json) records what is mapped
to what; the live mapping lives in Figma. Mapping a component set propagates to
every variant underneath it automatically.

## Motion

Two small scales, how long something takes and how it accelerates, in
`tokens/tokens.json` alongside the rest:

| Token | Value | For |
| --- | --- | --- |
| `duration/fast` | 100ms | A control answering a pointer: hover, pressed, focus, checked |
| `duration/base` | 150ms | Something that travels or fades rather than just recolours |
| `duration/slow` | 250ms | A surface arriving |
| `duration/loop` | 1000ms | One turn of a continuous indicator |
| `easing/standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | Anything already on screen changing |
| `easing/enter` | `cubic-bezier(0, 0, 0.2, 1)` | Anything arriving |

**Components do not name a duration.** Tailwind v4's own
`--default-transition-duration` and `--default-transition-timing-function` are
set to `duration/fast` and `easing/standard`, so every `transition-*` in the
library resolves to the scale without saying so, which is what made this a
change to one generated file rather than to sixteen components. A component
names a duration only when it wants something other than the default, through
`duration-[var(--duration-base)]`, and that reads as the exception it is. The
`components use motion tokens, not literals` contract check fails the build on a
`duration-200` or a written-out curve.

These exist in Figma as well, in a **Motion** collection alongside Semantic,
Dimension and Typography, created through the Plugin API. They use Figma's own
`TIMING` and `EASING` variable types rather than being faked as numbers and
strings, so a prototype transition can use the same values a component does.
Each carries the same description as the code and a `WEB` code syntax pointing
at its CSS variable, matching how every other variable in that file is set up.

Two differences to know about. Figma states durations in **seconds** where the
code states them in milliseconds, `duration/fast` is `0.1` there and `100ms`
here. And `TIMING`/`EASING` variables reject `scopes` entirely; Figma constrains
them by type, so unlike colour and dimension variables there is nothing to set.

This scale was defined in code first and added to Figma afterwards, which is the
reverse of every other foundation here. The weekly drift check does not cover
motion yet, it reads colour only.

Reduced motion is enforced once, in `src/styles/index.css`, rather than
component by component. Transitions and animations collapse to nothing, so
anything whose final state depends on an animation still lands on it. Continuous
indicators are the exception: marked `data-motion="loop"`, they keep turning at
half speed, because a frozen spinner reads as broken rather than calm.

Two things were fixed in the course of standardising this, both of which had
looked finished:

- **The Switch thumb did not move.** It changed sides by switching the track to
  `justify-end`, an alignment change, which cannot be transitioned, so the one
  control whose movement *is* the feedback was the one that jumped. It now
  translates 16px over `duration/base`. The transitioned property is `translate`
  rather than `transform`: Tailwind v4's `translate-*` utilities set the
  standalone `translate` property, and a transition list naming `transform`
  moves the thumb without animating it, which looks exactly like the jump it was
  meant to fix.
- **The Spinner stopped dead under reduced motion.** It now slows instead.

## Illustration and aspect ratio

`Illustration` holds a picture in a box of a fixed shape: `16:9`, `3:2`, `4:3` or
`1:1`, matching the `ratio` variant on the Figma Illustration component set.

The ratio is the point. The box is reserved at full height before the image
loads, so the page does not jump when it arrives, which is what an aspect ratio
is for, and why this is a component rather than a line in the documentation
saying to use 16:9. The image covers and crops from the centre, matching the
Fill scale mode the Figma component uses, so a wide image in a square box loses
its sides rather than squashing. With no `src` the box is left as
`surface/media`, which makes the loading and empty states the same deliberate
thing.

`alt` is required rather than optional, so the decision gets made instead of
skipped. Most illustrations are decorative and sit beside text that already
carries the meaning, so pass `alt=""` for those.

It composes rather than competing with Card: Card owns the slot and rounds it,
`Illustration` owns the shape, and neither needs to know about the other. That
is why its own corners are square.

The four ratios are a typed prop rather than tokens. Three or four values used
by one component do not need a token layer, and a union that only accepts those
four is stronger than a token anyone could sidestep. The Figma variant property
and the TypeScript union then say exactly the same thing.

`public/illustration-placeholder.jpg` is the library's own illustration,
exported from the Figma component rather than redrawn, so the two cannot
disagree. It is 1024px wide at 140KB and renders around 320px, so that leaves
headroom for a 2x display without shipping the 3.4MB original. In Figma it is
what a fresh instance shows until a designer swaps it.

The component does not default to it. With no `src` the box stays
`surface/media`, because that state is an image still loading or one that
failed, and filling it with the library's illustration would look like content
somebody chose.

Code Connect needs a component set to be published before it will map it, so
this one was recorded in `mappings.json` first and applied once the library went
out. Mapping the set propagated to all four variants.

## Colour modes

Colour is the only Figma collection with modes, and every colour token carries
both values. `tokens/tokens.json` holds them as `{ light, dark }` per token, and
`npm run tokens` emits three blocks: the light values into Tailwind's `@theme`,
then `[data-theme='light']` and `[data-theme='dark']` redeclaring the same
custom properties.

To use dark mode in an application, set the attribute on a root element:

```html
<html data-theme="dark">
```

That is the whole mechanism. Tailwind v4 colour utilities compile to
`var(--color-…)`, so redeclaring the variable under a selector is enough:
there is not one `dark:` variant anywhere in the components, and a component
asking for `surface/default` gets whichever value the current mode defines.
Because the attribute works in both directions, it also nests: a subtree marked
`data-theme="light"` inside a dark page renders light.

Nothing else switches. The type scale, spacing, radii and border widths are
shared by both modes. Elevation looks like an exception and is not: the shadow
tokens are built on `var(--color-shadow-default)`, which is itself a colour
token, so they deepen in dark on their own.

In Storybook, the Theme control in the toolbar switches both halves at once. The
canvas and docs pages follow the tokens directly; the sidebar and toolbar are a
separate React app whose theme is handed over at startup, so
`.storybook/manager.ts` mirrors the choice onto that document and
`public/manager-tokens.css` gives it the same tokens.

### Where the dark values came from

The Figma REST endpoint that returns every mode of every variable is
Enterprise-only and 403s on this plan. The plain file endpoint works and returns
*resolved* fills, and the Foundations / Colour page in the file happens to hold
one group per token, named for the variable, with a Light and a Dark swatch each
pinned to its mode. Reading those two swatches reads the two values.

`npm run tokens:modes` does that, and the workflow of the same name runs it with
the repository's Figma token. It prints the light values alongside the dark ones
deliberately: they should match what `tokens.json` already had, so they act as a
check that it is reading the right thing. On the run that produced the current
palette, 55 of 55 agreed.

## Versions

There are two things being versioned, and they are not the same.

**The package is semver.** Consumers pin `@yldio/mothership-ui` in a lockfile and
need to know when an upgrade will break them, which is exactly the question
semver answers. Releases are cut by tag; see **Releasing** above.

**The Storybook is every commit.** It redeploys on each push to `main`, so what
is documented there is the tip of the branch rather than the last release. The
Changelog page lists those commits under the day they landed, newest first,
which is all the version a continuously deployed site needs. There is nothing
to count. Each entry carries the kind of change it was, read from the verb its
description opens with; only unambiguous verbs are labelled, and everything
else is Changed rather than guessed at.

The generator still names each commit `29.09.2026.9`, the day plus which
change of that day it was, and that name is in `src/changelog.json` if
anything ever needs to refer to one. It is not shown on the page: under a date
heading it was the same date twice.

That split is the honest description of a library that is published on a tag but
documented continuously. It replaced a simpler story in which everything was
calendar-versioned, because nothing was published and there was no install to
pin, which stopped being true the moment this went to npm.

The Changelog page in Storybook lists them, newest first, each linking to its
commit. It is generated by [scripts/build-changelog.mjs](scripts/build-changelog.mjs)
from the git history at build time; see the note in that file for why it is not
fetched from the GitHub API in the browser.

## Contract checks

`npm run check`, after a `npm run build-storybook`. Every push and pull request
runs it, and a failure blocks the deploy.

Type-checking and the build catch code that cannot compile. These catch the
things that fail silently, each of which has either happened here or could
happen without anyone noticing:

| Check | What it catches |
| --- | --- |
| Generated tokens are current | `src/styles/tokens.css` edited by hand, or left stale after a change to `tokens/tokens.json` |
| Components use tokens, not colour literals | a hard-coded hex or `rgb()` anywhere in `src/components` |
| Internal links resolve | a link to a story whose title has been renamed, which renders as a blank page rather than an error |
| Welcome page counts are current | the component, token and variant counts stated as fact on the Welcome page drifting as the library grows |
| CSS overrides still target real Storybook markup | a Storybook upgrade renaming an internal that `manager-head.html` or `preview-head.html` hangs a rule off, so the rule silently stops applying |
| Every component page has guidance | a component added without a when-to-use and Do / Do not entry, which still builds and renders, just with nothing at the top of its page |
| Accessibility failures still fail the build | the a11y suite being downgraded to warnings, losing its stylesheet, or losing axe's hook, each of which leaves it reporting a clean run having checked nothing |

The last one is the important one. The sidebar and docs chrome are restyled by
targeting Storybook's own markup, which is not a public API, and when one of
those hooks disappears the styling simply reverts to Storybook's defaults with
no error anywhere.

What none of them cover is the *value* a rule resolves to: whether a hover is
our grey or Storybook's purple. The accessibility suite below now runs a real
browser, so measuring computed styles is no longer out of reach; nothing reads
them yet.

## Accessibility checks

`npm test`. Every push and pull request runs it, and so does a release.

axe runs against every story, in a real Chromium, in both colour modes. There
are no test files. Each component already has a story per variant and per
state, so the stories are the corpus. Write a component with stories and it is
covered, with nothing to remember.

Two runs rather than one because contrast is the failure this catches most
often, and contrast is exactly what differs between light and dark: a pairing
that passes on white can fail on near-black. `initialGlobals` pins the theme
per Vitest project, so each run renders every story in its own mode.

Scoped to axe's WCAG A and AA rule tags, which is the bar the library claims.
The rest of axe is best practice rather than conformance, and mixing the two
would mean a red build no longer reads as "this does not meet AA".

It found three real problems on its first honest run, all present in both
modes: a `Switch` in the trailing slot of a `ListItem` had no accessible name
at all, in four places; and the changelog's prose link was distinguished from
the text around it by colour alone, at 1.34:1. The switch case is now a type
error. `Switch` takes children, `aria-label` or `aria-labelledby`, and will
not compile without one, which is where that particular mistake belongs, since
it is invisible on screen and only a screen reader would ever have found it.

Three things about the setup are load-bearing, and all three fail by passing:
addon-a11y ships `test: 'todo'`, which turns violations into warnings; Vitest
does not inherit the root Vite config, so without Tailwind every story renders
unstyled and contrast has nothing to measure; and since Storybook 10.3 the
Vitest addon stops wiring addon annotations, axe's `afterEach` among them, if
it finds a setup file calling `setProjectAnnotations`, which is what older
guides tell you to write. Contract check 10 asserts all three.

## Design review

`.claude/skills/design-review`, run by `.github/workflows/design-review.yml` on
every pull request.

The checks above decide everything a script can decide. This is the rest: a
`<button>` with utility classes where `Button` already exists, a control that
cannot be reached by keyboard, a component shipped with hover and focus but no
disabled state, a new component with no story and so no documentation and no
accessibility coverage. None of that fails a build, and all of it is how a
design system quietly stops being one.

The skill is the standard, written down. The workflow is only the trigger.
Claude checks the repository out, runs the same checks a reviewer would, and
comments on the diff. It is read-only, with no permission to edit the branch.

It is advisory on purpose. Its own workflow, not a required check, and a
failure blocks nothing. A gate that fails differently on a re-run gets switched
off within a fortnight and takes the checks that did work with it. It is also
told to skip anything the automated checks already cover and to stop at five
findings, because a review of twenty small things gets skimmed and the two that
mattered go with it.

Dormant until the Claude GitHub App is installed on the repository and
`ANTHROPIC_API_KEY` is in its secrets. Without the secret the review step is
skipped rather than failed, so the workflow is harmless in the meantime.

## Where the code departs from the Figma file, and why

Figma models everything as variants. Some of those axes are states the browser
already owns, and reproducing them as props would produce components nobody can
actually use. The mapping:

- **Hover and pressed are CSS states, not props.** The `State` axis on Button,
  IconButton, ListItem, Tab, MenuItem, Checkbox, Radio and Switch maps to
  `:hover`, `:active` and `:disabled`. `loading`, `disabled` and `selected`
  remain props, because those are application state.
- **Focus is implemented.** Focus is not a variant in the file, but the
  `focus/ring` effect style and the `color/focus/ring` token are still there,
  the description notes they were kept so it can be reintroduced. Keyboard
  focus has to be visible, so every interactive component uses it
  (`src/lib/focus.ts`).
- **Select opens a Menu, not the browser's popup.** The Figma `Active` variant
  draws the open list as a Menu instance, and so does the code: one floating
  surface in the system rather than a native popup that cannot be styled and
  looks different on every platform. It was a native `<select>` until that was
  brought into line.

  Everything the native element used to give away is implemented: the trigger is
  a `combobox`, the list a `listbox` of `option`s, arrow keys and Home and End
  move through it skipping disabled rows, Enter and Space choose, Escape closes
  and returns focus, Tab closes on the way past, typing jumps to the option
  starting with what was typed, and a click elsewhere dismisses. Options are
  still declared as `<option>` children, which is what a select looks like in
  any codebase, and are read into the list rather than rendered.

  The one thing it cannot give back is the mobile picker: a native select opens
  the operating system's own wheel, which beats any list a page can draw on a
  phone. Worth knowing for a form used mostly on mobile. `name` submits through
  a hidden input, and `onChange` became `onValueChange`, which takes the value
  rather than an event.
- **Icons come from `lucide-react`.** The Figma Icon set is Lucide drawn on a
  24px grid with a 2px round stroke, so this is the same artwork from its
  source rather than re-exported SVG. Sizes stay on the 16/20/24/32 scale, and
  colour inherits `currentColor` so the parent slot controls it. Enumerate the
  set with the exported `iconNames` array, never `Object.keys(icons)`, since build
  tooling that walks the module appends its own keys to exported objects, and
  Storybook's docgen does exactly that.
- **Fixed widths are dropped.** Figma instances carry a width (Card 320, Banner
  480, TextField 358, ListItem 400). Components are fluid and fill their
  container; `CardGrid` reflows on `minCardWidth`.
- **Tooltip arrows are centred** on the trigger, where Figma gives each
  placement its own arrow geometry pinned near the bubble's leading edge.
## Accessibility carried over from the file

The component descriptions in Figma carry real accessibility constraints, and
the code enforces the ones it can:

- `IconButton` requires `label`; it becomes the accessible name.
- `Checkbox`, `Radio` and `Switch` put the label inside the control and pad the
  row to the 44px minimum touch target. The boxes themselves are 20px and 24px.
- `ListItem` is 48px minimum and marks the selected row with `aria-current`, so
  selection does not rely on background colour alone.
- `FieldHelperText` pairs its error message with an alert glyph, so an error is
  never colour alone, and `TextField`/`Select` wire it up with
  `aria-describedby` and `aria-invalid`.
- `Banner` is a live region, and `danger` uses `role="alert"`.
- `Modal` moves focus into the dialog, traps Tab inside it, restores focus to
  the trigger on close, and closes on Escape.
- `Spinner` renders visually-hidden text, because a spinner alone tells a
  screen-reader user nothing.
- Sizes below the touch target are flagged in each component's doc comment
  (`Button` `sm`, `IconButton` `sm`/`md`, `TextField` `sm`).

## Not built

`Booking / 1–4` on the Examples page are composed screens rather than library
components, so they are not included. The `Nav Shell` story composes a similar
screen from `NavShell`, `AppBar`, `ListItem` and `Button` to show the pieces
fit.
