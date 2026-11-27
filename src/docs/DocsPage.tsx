import { Controls, Primary, Stories, Title, Unstyled, useOf } from '@storybook/addon-docs/blocks'
import { Tab, Tabs } from '../components/Tabs'
import { guidance, type GuidanceItem } from './guidance'
import { prose } from './parts'

/**
 * The template every component page uses.
 *
 * Storybook's default page is Title, Description, Primary, Controls, Stories.
 * This replaces the Description with the lede plus the usage tabs, so the page
 * opens with the question you arrive holding: is this the right component.
 *
 * The Description block is deliberately not rendered. The guidance is built
 * from the same doc comment, so including both would say everything twice. The
 * comment itself is untouched, because it is what shows on hover in an editor,
 * and that is a different reader at a different moment.
 *
 * The tabs are the library's own Tabs and Tab. Those are presentational: they
 * render the tablist and the buttons and nothing else, so the panel wiring and
 * the keyboard handling below belong to whoever uses them, exactly as their
 * own documentation says.
 */

/** The component's first paragraph, which is its one-line definition. */
function lede(description: string): string {
  return description.split(/\n\s*\n/)[0]?.replace(/\s+/g, ' ').trim() ?? ''
}

/** `Icon Button` to `icon-button`, for ids that have to be unique on the page. */
const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/**
 * One rule, with its rendering above it where it has one.
 *
 * The example is `inert`: it is an illustration of a rule, not a working
 * control, and a page carrying a dozen of them would otherwise put a dozen
 * dead buttons in the tab order and read them all out to a screen reader. The
 * rule itself is the text, which stays in the accessibility tree.
 */
function Item({ item, tone }: { item: GuidanceItem; tone: 'do' | 'dont' }) {
  const { text, show } = typeof item === 'string' ? { text: item, show: null } : item
  return (
    <li className="flex flex-col gap-2">
      {show ? (
        <div
          inert
          // overflow-hidden because anything that positions itself outside its
          // trigger, a tooltip most of all, otherwise escapes the box and runs
          // across the column beside it. Clipping keeps each example inside
          // its own frame.
          // Centred, so anything that positions itself around its trigger has
          // room on both sides rather than running off the left edge.
          className="flex min-h-28 flex-wrap items-center justify-center gap-3 overflow-hidden rounded-md border border-border-subtle bg-surface-default px-4 py-6"
        >
          {show}
        </div>
      ) : null}
      <p className={`flex gap-2 ${prose} text-text-secondary`}>
        <span
          aria-hidden
          // Decoration. The column heading says which list this is, so
          // nothing depends on telling a tick from a cross.
          className={
            tone === 'do'
              ? 'select-none text-feedback-success-text'
              : 'select-none text-feedback-danger-text'
          }
        >
          {tone === 'do' ? '\u2713' : '\u2715'}
        </span>
        <span className="min-w-0">{text}</span>
      </p>
    </li>
  )
}

function Column({ title, items, tone }: { title: string; items: GuidanceItem[]; tone: 'do' | 'dont' }) {
  if (!items.length) return null
  return (
    <section className="flex min-w-0 flex-1 flex-col gap-3">
      <h2 className="text-label-lg text-text-primary">{title}</h2>
      <ul className="flex flex-col gap-5">
        {items.map((item) => (
          <Item key={typeof item === 'string' ? item : item.text} item={item} tone={tone} />
        ))}
      </ul>
    </section>
  )
}

function Guidance({ name, description }: { name: string; description: string }) {
  const entry = guidance[name]
  const opening = entry?.use || lede(description)
  const hasUsage = Boolean(entry && (entry.dos.length || entry.donts.length))

  const base = `guidance-${slug(name) || 'component'}`
  const tabId = `${base}-tab-usage`
  const panelId = `${base}-panel-usage`

  return (
    // Unstyled strips Storybook's prose styling from the subtree. It renders
    // its own wrapper and does not forward className, so this block's own
    // classes go on a div inside it.
    //
    // It is not enough on its own. Tailwind v4 emits utilities inside `@layer
    // utilities`, and a layered rule loses to an unlayered one however
    // specific it is, so Storybook's own docs rules still win. The unlayered
    // counterpart lives in .storybook/preview-head.html, keyed on the
    // `ms-guidance` class below.
    <Unstyled>
      <div className="ms-guidance mb-8 flex flex-col gap-6">
        {opening ? <p className={`${prose} text-text-primary`}>{opening}</p> : null}

        {hasUsage && entry ? (
          <div className="flex flex-col gap-6">
            {/*
              One tab today. It is a section heading that can take siblings
              later without the page being rebuilt around them, which is also
              the thing to watch: Tab's own guidance says two to five peer
              sections, and one is below that. Either a second tab earns its
              place or this becomes a plain heading.
            */}
            <Tabs label={`Documentation for ${name}`}>
              <Tab id={tabId} aria-controls={panelId} active>
                Usage
              </Tab>
            </Tabs>

            <div
              role="tabpanel"
              id={panelId}
              aria-labelledby={tabId}
              // Focusable, because the panel holds text rather than a control,
              // and a keyboard user needs somewhere to land after the tab.
              tabIndex={0}
              className="flex flex-col gap-8 sm:flex-row sm:gap-10"
            >
              <Column title="Do" items={entry.dos} tone="do" />
              <Column title="Do not" items={entry.donts} tone="dont" />
            </div>
          </div>
        ) : null}
      </div>
    </Unstyled>
  )
}

export function DocsPage() {
  // `useOf('meta')` is how a block reads the file it is rendering for. The
  // shape is not part of the public types, so everything below is optional.
  const resolved = useOf('meta') as {
    preparedMeta?: {
      title?: string
      parameters?: { docs?: { description?: { component?: string } } }
    }
  }
  const meta = resolved?.preparedMeta
  const title = meta?.title ?? ''
  // `Components/Form Elements/Icon Button` keys as `Icon Button`.
  const name = title.split('/').pop() ?? ''
  const description = meta?.parameters?.docs?.description?.component ?? ''

  return (
    <>
      <Title />
      <Guidance name={name} description={description} />
      <Primary />
      <Controls />
      <Stories />
    </>
  )
}
