import { Controls, Primary, Stories, Title, Unstyled, useOf } from '@storybook/addon-docs/blocks'
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Tab, Tabs } from '../components/Tabs'
import { guidance, type Guidance, type GuidanceItem } from './guidance'
import { prose } from './parts'

/**
 * The template every component page uses.
 *
 * Storybook's default page is Title, Description, Primary, Controls, Stories.
 * This opens with the name and the sentence saying when to reach for the
 * component, which is the question you arrive holding, and then splits the
 * rest across two tabs: Overview for the canvas, the props table and the
 * stories, Usage for the Do and Do not lists.
 *
 * The Description block is deliberately not rendered. The guidance is written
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

/** The example frame's padding above and below, which the height has to carry. */
const FRAME_PADDING = 48
/** Nothing shorter than this, however small the examples on a page are. */
const FRAME_MIN = 112

/**
 * One rule, with its rendering above it where it has one.
 *
 * The frame is a fixed height, set for the whole page by the panel below, so
 * the cards in a column are the same size as each other and as the ones
 * beside them. The example sits in the middle of it.
 *
 * The frame is `inert`: it is an illustration of a rule, not a working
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
          className="flex h-[var(--ms-example-height,7rem)] items-center justify-center overflow-hidden rounded-md border border-border-subtle bg-surface-default px-4"
        >
          {/* The measured element. Its height is the example's own, which is
              what the page needs to know; the frame's is the answer. */}
          <div
            data-example
            // Centred, so anything that positions itself around its trigger
            // has room on both sides rather than running off the left edge.
            className="flex flex-wrap items-center justify-center gap-3"
          >
            {show}
          </div>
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
        {/* Keyed by position. The rule itself used to be the key, which it
            can no longer be now that some of them carry a link and are
            therefore nodes rather than strings. These lists are written out
            by hand and never reordered at runtime, so the position is as
            stable a key as the text was. */}
        {items.map((item, i) => (
          <Item key={i} item={item} tone={tone} />
        ))}
      </ul>
    </section>
  )
}

/**
 * The Do and Do not lists, with every example frame on the page the same
 * height.
 *
 * One height for the whole library would not work: the examples run from a
 * single button to a whole empty state, so a height that holds the tallest
 * leaves most of them in a box of mostly air, and one that suits the common
 * case cuts the tall ones in half. A height per page is the compromise, and
 * the page is also where the comparison happens, because two cards are only
 * ever seen beside each other within one.
 *
 * It has to be measured rather than declared, because the examples are live
 * components: their height is whatever the current tokens, type and copy add
 * up to, and a number written down here would be wrong the first time any of
 * those changed. The pass runs when the panel opens, because a panel that is
 * display:none measures zero.
 */
function Usage({ entry, open }: { entry: Guidance; open: boolean }) {
  const panel = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | null>(null)

  useLayoutEffect(() => {
    const root = panel.current
    if (!open || !root) return

    const measure = () => {
      const examples = [...root.querySelectorAll<HTMLElement>('[data-example]')]
      if (!examples.length) return
      const tallest = Math.max(...examples.map((el) => el.getBoundingClientRect().height))
      setHeight(Math.max(FRAME_MIN, Math.ceil(tallest) + FRAME_PADDING))
    }

    measure()
    // The examples reflow when the window does, and a narrower column wraps
    // some of them onto a second line, which changes the answer.
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [open])

  return (
    <div
      ref={panel}
      className="flex flex-col gap-8 sm:flex-row sm:gap-10"
      style={height ? ({ '--ms-example-height': `${height}px` } as CSSProperties) : undefined}
    >
      <Column title="Do" items={entry.dos} tone="do" />
      <Column title="Do not" items={entry.donts} tone="dont" />
    </div>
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
  const description =
    meta?.parameters?.docs?.description?.component ?? meta?.component?.__docgenInfo?.description ?? ''

  const entry = guidance[name]
  const hasUsage = Boolean(entry && (entry.dos.length || entry.donts.length))
  // When to use it, which is why anyone opened the page. It sits under the
  // name rather than inside a tab, because it is true of both of them.
  const opening = entry?.use || lede(description)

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

      {/* Unstyled strips Storybook's prose styling from the subtree. It
          renders its own wrapper and does not forward className, so this
          block's own classes go on a div inside it.

          It is not enough on its own. Tailwind v4 emits utilities inside
          `@layer utilities`, and a layered rule loses to an unlayered one
          however specific it is, so Storybook's own docs rules still win. The
          unlayered counterpart lives in .storybook/preview-head.html, keyed
          on the `ms-guidance` class below. */}
      <Unstyled>
        <div className="ms-guidance mb-8 flex flex-col gap-6">
          {opening ? <p className={`${prose} text-text-primary`}>{opening}</p> : null}
          {hasUsage ? (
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
          ) : null}
        </div>
      </Unstyled>

      <div {...(hasUsage ? panelProps('overview') : {})}>
        <Primary />
        <Controls />
        <Stories />
      </div>

      {hasUsage && entry ? (
        <Unstyled>
          <div {...panelProps('usage')} className="ms-guidance">
            <Usage entry={entry} open={open === 'usage'} />
          </div>
        </Unstyled>
      ) : null}
    </>
  )
}
