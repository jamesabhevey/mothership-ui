import { Controls, Primary, Stories, Title, Unstyled, useOf } from '@storybook/addon-docs/blocks'
import { guidance } from './guidance'
import { prose } from './parts'

/**
 * The template every component page uses.
 *
 * Storybook's default page is Title, Description, Primary, Controls, Stories.
 * This replaces the Description with the lede plus the guidance block, so the
 * page opens with the question you arrive holding: is this the right component.
 *
 * The Description block is deliberately not rendered. Guidance is built from
 * the same doc comment, so including both would say everything twice. The
 * comment itself is untouched, because it is what shows on hover in an editor,
 * and that is a different reader at a different moment.
 */

/** The component's first paragraph, which is its one-line definition. */
function lede(description: string): string {
  return description.split(/\n\s*\n/)[0]?.replace(/\s+/g, ' ').trim() ?? ''
}

function List({ title, items, tone }: { title: string; items: string[]; tone: 'do' | 'dont' }) {
  if (!items.length) return null
  return (
    <section className="flex min-w-0 flex-1 flex-col gap-2">
      {/*
        h2 under the page's h1, styled small. The level is what a screen
        reader navigates by; the size is what the eye needs, and a section
        label this short does not want to be 24px.
      */}
      <h2 className="text-label-lg text-text-primary">{title}</h2>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item} className={`flex gap-2 ${prose} text-text-secondary`}>
            <span
              aria-hidden
              className={
                // The glyph is decoration. Each list has a heading that says
                // which it is, so nothing here depends on the tick or the
                // cross being told apart.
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
    </section>
  )
}

function Guidance({ name, description }: { name: string; description: string }) {
  const entry = guidance[name]
  const opening = entry?.use || lede(description)

  return (
    // Unstyled strips Storybook's prose styling from the subtree. It renders
    // its own wrapper and does not forward className, so this block's own
    // classes go on a div inside it.
    //
    // It is not enough on its own. Tailwind v4 emits utilities inside `@layer
    // utilities`, and a layered rule loses to an unlayered one however
    // specific it is, so Storybook's `.sbdocs-content h2` still wins. The
    // unlayered counterpart lives in .storybook/preview-head.html, keyed on
    // the `ms-guidance` class below.
    <Unstyled>
      <div className="ms-guidance mb-8 flex flex-col gap-6">
        {opening ? (
          <section className="flex flex-col gap-2">
            <h2 className="text-label-lg text-text-primary">When to use</h2>
            <p className={`${prose} text-text-primary`}>{opening}</p>
          </section>
        ) : null}

        {entry ? (
          <div className="flex flex-col gap-6 rounded-lg border border-border-subtle p-5 sm:flex-row sm:gap-8">
            <List title="Do" items={entry.dos} tone="do" />
            <List title="Do not" items={entry.donts} tone="dont" />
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
