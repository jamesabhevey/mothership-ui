import { Controls, Primary, Stories, Title, Unstyled, useOf } from '@storybook/addon-docs/blocks'
import { useState, type KeyboardEvent } from 'react'
import { Tab, Tabs } from '../components/Tabs'
import { guidance, type GuidanceItem } from './guidance'
import { prose } from './parts'

/**
 * The template every component page uses.
 *
 * Storybook's default page is Title, Description, Primary, Controls, Stories.
 * This splits it across two tabs. Overview is what the component is and what
 * it does: the opening line, the canvas, the props table and the stories.
 * Usage is when to reach for it, with the Do and Do not lists.
 *
 * The Description block is deliberately not rendered. The opening line is cut
 * from the same doc comment, so including both would say everything twice.
 * The comment itself is untouched, because it is what shows on hover in an
 * editor, and that is a different reader at a different moment.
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
          {tone === 'do' ? '✓' : '✕'}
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

const PANELS = ['overview', 'usage'] as const
type Panel = (typeof PANELS)[number]
const LABELS: Record<Panel, string> = { overview: 'Overview', usage: 'Usage' }

export function DocsPage() {
  // `useOf('meta')` is how a block reads the file it is rendering for. The
  // shape is not part of the public types, so everything below is optional.
  const resolved = useOf('meta') as {
    preparedMeta?: {
      title?: string
      // react-docgen reads the component's doc comment and hangs it here.
      // `parameters.docs.description.component` is the other place a
      // description can live, and it holds something only when a story file
      // sets one by hand, which none of ours do.
      component?: { __docgenInfo?: { description?: string } }
      parameters?: { docs?: { description?: { component?: string } } }
    }
  }
  const meta = resolved?.preparedMeta
  const title = meta?.title ?? ''
  // `Components/Form Elements/Icon Button` keys as `Icon Button`.
  const name = title.split('/').pop() ?? ''
  const opening = lede(
    meta?.parameters?.docs?.description?.component ?? meta?.component?.__docgenInfo?.description ?? '',
  )

  const entry = guidance[name]
  const hasUsage = Boolean(entry && (entry.dos.length || entry.donts.length))

  const [open, setOpen] = useState<Panel>('overview')

  const base = `guidance-${slug(name) || 'component'}`
  const tabId = (panel: Panel) => `${base}-tab-${panel}`
  const panelId = (panel: Panel) => `${base}-panel-${panel}`

  /**
   * The keyboard model for tabs: left and right move the selection, Home and
   * End jump to the ends, and the selection takes focus with it. The inactive
   * tab carries tabindex -1, so Tab steps past the row into the panel rather
   * than through every tab in it.
   */
  const onKeyDown = (event: KeyboardEvent) => {
    const at = PANELS.indexOf(open)
    const to =
      event.key === 'ArrowRight'
        ? (at + 1) % PANELS.length
        : event.key === 'ArrowLeft'
          ? (at - 1 + PANELS.length) % PANELS.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? PANELS.length - 1
              : -1
    if (to < 0) return
    event.preventDefault()
    setOpen(PANELS[to])
    // Found by id rather than held in a ref: the page already has to give
    // every tab a unique id for aria-controls to point at.
    document.getElementById(tabId(PANELS[to]))?.focus()
  }

  // Both panels stay mounted and the closed one is display:none, which takes
  // it out of the accessibility tree as surely as removing it would.
  // Unmounting would tear down and rebuild every story canvas on the page
  // each time someone looked at Usage.
  const panelProps = (panel: Panel) => ({
    role: 'tabpanel',
    id: panelId(panel),
    'aria-labelledby': tabId(panel),
    // Focusable, because a panel of prose holds nothing a keyboard can reach,
    // and a reader needs somewhere to land after the tab row.
    tabIndex: 0,
    hidden: open !== panel,
  })

  return (
    <>
      <Title />

      {hasUsage && entry ? (
        // Unstyled strips Storybook's prose styling from the subtree. It
        // renders its own wrapper and does not forward className, so this
        // block's own classes go on a div inside it.
        //
        // It is not enough on its own. Tailwind v4 emits utilities inside
        // `@layer utilities`, and a layered rule loses to an unlayered one
        // however specific it is, so Storybook's own docs rules still win.
        // The unlayered counterpart lives in .storybook/preview-head.html,
        // keyed on the `ms-guidance` class below.
        <Unstyled>
          <div className="ms-guidance mb-8">
            <Tabs label={`Documentation for ${name}`} onKeyDown={onKeyDown}>
              {PANELS.map((panel) => (
                <Tab
                  key={panel}
                  id={tabId(panel)}
                  aria-controls={panelId(panel)}
                  active={open === panel}
                  tabIndex={open === panel ? 0 : -1}
                  onClick={() => setOpen(panel)}
                >
                  {LABELS[panel]}
                </Tab>
              ))}
            </Tabs>
          </div>
        </Unstyled>
      ) : null}

      <div {...(hasUsage ? panelProps('overview') : {})}>
        {opening ? (
          <Unstyled>
            <div className="ms-guidance mb-8">
              <p className={`${prose} text-text-primary`}>{opening}</p>
            </div>
          </Unstyled>
        ) : null}
        <Primary />
        <Controls />
        <Stories />
      </div>

      {hasUsage && entry ? (
        <Unstyled>
          <div {...panelProps('usage')} className="ms-guidance flex flex-col gap-6">
            {entry.use ? <p className={`${prose} text-text-primary`}>{entry.use}</p> : null}
            <div className="flex flex-col gap-8 sm:flex-row sm:gap-10">
              <Column title="Do" items={entry.dos} tone="do" />
              <Column title="Do not" items={entry.donts} tone="dont" />
            </div>
          </div>
        </Unstyled>
      ) : null}
    </>
  )
}
