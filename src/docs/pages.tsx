import { storyHref, toStoryId } from './parts'

/**
 * Where each component's page lives, by the name the code and the guidance
 * call it.
 *
 * A Storybook id is derived from the title, and the title carries the whole
 * folder path, so `Select` is `components-form-elements-select--docs`. There
 * is no way to work that out from the name alone, and nothing in the preview
 * can ask the index for it, so it is written down once here. Once, because
 * the catalog needs the same table and used to carry its own copy: two lists
 * of the same 31 titles, either of which could be the one that got updated.
 *
 * The contract checks resolve every id built from this table against the
 * built index, so a renamed title fails the build rather than leaving a link
 * pointing at a blank page. That has happened before.
 */
export const componentPages: Record<string, string> = {
  AppBar: 'Components/Navigation/App Bar',
  Avatar: 'Components/Content Presentation/Avatar',
  Badge: 'Components/Content Presentation/Badge',
  Banner: 'Components/Content Presentation/Banner',
  Button: 'Components/Form Elements/Button',
  Card: 'Components/Content Presentation/Card',
  CardGrid: 'Components/Blocks/Card Grid',
  Checkbox: 'Components/Form Elements/Checkbox',
  Divider: 'Components/Content Presentation/Divider',
  EmptyState: 'Components/Blocks/Empty State',
  FieldHelperText: 'Components/Form Elements/Field Text/Field Helper Text',
  FieldLabel: 'Components/Form Elements/Field Text/Field Label',
  FormSection: 'Components/Blocks/Form Section',
  Illustration: 'Assets/Illustration',
  Icon: 'Assets/Iconography/Icon',
  IconButton: 'Components/Form Elements/Icon Button',
  ListItem: 'Components/Content Presentation/List Item',
  Menu: 'Components/Navigation/Menu/Menu',
  MenuItem: 'Components/Navigation/Menu/Menu Item',
  Modal: 'Components/Content Presentation/Modal',
  NavShell: 'Components/Blocks/Nav Shell',
  PageHeader: 'Components/Blocks/Page Header',
  Radio: 'Components/Form Elements/Radio',
  Select: 'Components/Form Elements/Select',
  SettingsRowGroup: 'Components/Blocks/Settings Row Group',
  Spinner: 'Components/Content Presentation/Spinner',
  Switch: 'Components/Form Elements/Switch',
  Tab: 'Components/Navigation/Tabs/Tab',
  Tabs: 'Components/Navigation/Tabs/Tabs',
  TextField: 'Components/Form Elements/Text Field',
  Tooltip: 'Components/Content Presentation/Tooltip',
}

/** The docs page id for a component, by name. */
export const pageId = (name: string) => `${toStoryId(componentPages[name] ?? name)}--docs`

/**
 * A component's name in running text, linked to its page.
 *
 * Underlined, not just coloured. These sit inside a sentence, where colour
 * alone is the one thing that cannot be relied on to say a word is a link.
 *
 * target="_top" because this renders inside the preview iframe, and a link
 * left to itself would load the whole Storybook inside that frame.
 */
export function PageLink({ name, children }: { name: string; children?: string }) {
  return (
    <a
      href={storyHref(pageId(name))}
      target="_top"
      className="text-text-link underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
    >
      {children ?? name}
    </a>
  )
}
