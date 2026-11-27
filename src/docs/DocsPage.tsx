import { useState, type KeyboardEvent } from 'react'
import { Controls, Primary, Stories, Title, Unstyled, useOf } from '@storybook/addon-docs/blocks'
import { Tab, Tabs } from '../components/Tabs'
import { guidance } from './guidance'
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

function Items({ items, tone }: { items: string[]; tone: 'do' | 'dont' }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item} className={`flex gap-2 ${prose} text-text-secondary`}>
          <span
            aria-hidden
            // Decoration. The tab this panel belongs to says which list it is,
            // so nothing depends on telling a tick from a cross.
            className={
              tone === 'do'
                ? 'select-none text-feedback-success-text'
                : 'select-none text-feedback-danger-text'
            }
          >
            {tone === 'do' ? '✓' : '✕'}
          </span>
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  )
}

function Guidance({ name, description }: { name: string; description: string }) {
  const entry = guidance[name]
  const opening = entry?.use || lede(description)

  const panels = (
    [
      { key: 'do', label: 'Do', items: entry?.dos ?? [], tone: 'do' },
      { key: 'dont', label: 'Do not', items: entry?.donts ?? [], tone: 'dont' },
    ] as const
  ).filter((panel) => panel.items.length > 0)

  const [active, setActive] = useState<string | undefined>(panels[0]?.key)
  const base = `guidance-${slug(name) || 'component'}`
  const tabId = (key: string) => `${base}-tab-${key}`
  const panelId = (key: string) => `${base}-panel-${key}`

  /**
   * Left and right move between the tabs, Home and End jump to the ends, and
   * the tab that takes focus is the one that opens.
   *
   * Both tabs stay in the DOM, so the next one can be focused straight after
   * the state change rather than waiting for a render.
   */
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const current = panels.findIndex((panel) => panel.key === active)
    const next =
      event.key === 'ArrowRight'
        ? (current + 1) % panels.length
        : event.key === 'ArrowLeft'
          ? (current - 1 + panels.length) % panels.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? panels.length - 1
              : null

    if (next === null) return
    event.preventDefault()
    const key = panels[next]?.key
    if (!key) return
    setActive(key)
    document.getElementById(tabId(key))?.focus()
  }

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

        {panels.length ? (
          <div className="flex flex-col gap-4">
            <Tabs label={`Usage guidance for ${name}`}>
              {panels.map((panel) => (
                <Tab
                  key={panel.key}
                  id={tabId(panel.key)}
                  aria-controls={panelId(panel.key)}
                  active={panel.key === active}
                  // Roving tabindex: the whole tablist is one stop, and the
                  // arrow keys move inside it.
                  tabIndex={panel.key === active ? 0 : -1}
                  onClick={() => setActive(panel.key)}
                  onKeyDown={onKeyDown}
                >
                  {panel.label}
                </Tab>
              ))}
            </Tabs>

            {panels.map((panel) => (
              <div
                key={panel.key}
                role="tabpanel"
                id={panelId(panel.key)}
                aria-labelledby={tabId(panel.key)}
                hidden={panel.key !== active}
                // Focusable, because the panel holds text rather than a
                // control, and a keyboard user needs somewhere to land after
                // leaving the tab.
                tabIndex={0}
              >
                <Items items={panel.items} tone={panel.tone} />
              </div>
            ))}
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
