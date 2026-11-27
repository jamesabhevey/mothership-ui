/**
 * When to use each component, and what to do and not do with it.
 *
 * Rendered at the top of every component page, above the preview, because it
 * answers the question you arrive with: is this the right component. The prop
 * table answers a later one.
 *
 * Nothing here is new. Every line was already stated in the component's own
 * doc comment or, for Button and Icon Button, in the Docs frame on their Figma
 * page. This file restructures that into something scannable and consistent
 * rather than inventing design positions the system has not actually taken.
 * Where a component's guidance is thin, its section is thin, and that is the
 * useful signal: it marks where the thinking has not been written down yet.
 *
 * The doc comments stay as they are. They are what a developer sees on hover
 * in an editor, which is a different moment and a different audience. These
 * two say the same things in different shapes; keep them in step by hand.
 *
 * Keyed by the last segment of the story title, so `Components/Form
 * Elements/Icon Button` is `Icon Button`. The `every component has guidance`
 * contract check fails the build when a component page has no entry.
 */
import type { ReactNode } from 'react'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { IconButton } from '../components/IconButton'
import { Trash2 } from 'lucide-react'

export type GuidanceItem =
  /** Just the rule, for one that has nothing to show. */
  | string
  /**
   * The rule plus a rendering of it.
   *
   * On a Do that is the right thing; on a Do not it is the wrong thing, drawn
   * so the fault is visible rather than captioned. Live components, not
   * screenshots, so the examples follow the tokens and both colour modes
   * without anything to keep in step.
   *
   * Left off where a rule is not visual. Focus order, an accessible name, a
   * keyboard model and a semantic choice all look identical on screen, and a
   * picture that cannot show the difference teaches the reader to stop looking
   * at the pictures.
   */
  | { text: string; show: ReactNode }

export type Guidance = {
  /** What this is for. One or two sentences, in the shape of a decision. */
  use: string
  /** What to do with it. */
  dos: GuidanceItem[]
  /** What not to do, and what to reach for instead. */
  donts: GuidanceItem[]
}

export const guidance: Record<string, Guidance> = {
  Button: {
    use: 'Triggers an action: submitting a form, confirming a decision, starting a flow.',
    dos: [
      {
        text: 'Keep one Primary per view. Every other action beside it is Secondary or Tertiary.',
        show: (
          <>
            <Button variant="primary">Save changes</Button>
            <Button variant="secondary">Cancel</Button>
          </>
        ),
      },
      'Use Tertiary for low emphasis actions in dense layouts such as table rows and toolbars.',
      {
        text: 'Reserve Destructive for irreversible actions such as delete.',
        show: <Button variant="destructive">Delete account</Button>,
      },
      {
        text: 'Use md or lg on touch. sm is 32px, under the 44px minimum target.',
        show: <Button size="lg">Continue</Button>,
      },
    ],
    donts: [
      {
        text: 'Do not use it to navigate to another screen or an external page. Use a link or ListItem, so the control matches what actually happens.',
        show: <Button variant="primary">View all bookings</Button>,
      },
      {
        text: 'Do not use it for an icon-only action. IconButton carries a required label.',
        show: (
          <Button variant="secondary" aria-hidden>
            <Trash2 size={16} strokeWidth={2} />
          </Button>
        ),
      },
      'Do not show leading or trailing icons while loading, so only the spinner shows.',
    ],
  },

  'Icon Button': {
    use: 'An action with no room for a visible label: a toolbar, a table row, an app bar, the close control on a modal.',
    dos: [
      'Fill in label. It is the only accessible name the control has.',
      {
        text: 'Use lg on touch, or pad the hit area. sm is 32px and md is 40px, both under 44px.',
        show: <IconButton label="Delete" size="lg" icon={<Trash2 />} />,
      },
      'Pick a glyph that is unambiguous on its own.',
    ],
    donts: [
      'Do not use one where you would need a tooltip to explain it. Use Button with a visible label.',
      'Do not treat a tooltip as the name. A tooltip is not an accessible name.',
    ],
  },

  'Text Field': {
    use: 'Collects a single line of freeform text: a name, an email address, a search term, a reference number.',
    dos: [
      'Give it a visible label.',
      'Use md or lg on touch. sm is 32px, under the 44px minimum.',
    ],
    donts: [
      'Do not use it for choosing from a fixed set of options. That needs Select.',
      'Do not replace the label with a placeholder. A placeholder is not a label.',
    ],
  },

  Checkbox: {
    use: 'Selects any number of options from a set, including none. Also for a standalone opt-in such as accepting terms.',
    dos: [
      'Give every checkbox a visible label, placed beside the box.',
      'Let the whole padded row be the target. The box alone is 20px.',
    ],
    donts: [
      'Do not use it for mutually exclusive choices. That needs Radio.',
      'Do not use it for a setting that applies the moment it is changed. That needs Switch.',
    ],
  },

  Select: {
    use: 'Chooses one option from a list that stays collapsed until opened. For more than about five options, or options familiar enough to pick without seeing them all.',
    dos: [
      'Keep options written as option children. They are read into the list rather than rendered.',
      'Think twice on a form used mostly on a phone. A native select opens the operating system picker, which is easier to use than any list a page can draw.',
    ],
    donts: [
      'Do not use it for two or three options worth comparing at a glance. That needs Radio.',
      'Do not use it for freeform input. That needs TextField.',
    ],
  },

  Radio: {
    use: 'Picks exactly one option from a visible set of two to five, where seeing them all at once helps the decision.',
    dos: [
      'Group them in a fieldset with a legend. They share a group label, and arrow keys move between them rather than Tab.',
      'Have one selected from the start. A radio cannot be unselected by clicking it again.',
      'Let the whole padded row be the target. The control alone is 20px.',
    ],
    donts: [
      'Do not use one for an optional single choice, since it cannot be cleared.',
      'Do not use radios for more than about five options. That needs Select.',
      'Do not use them for independent choices. Those need Checkbox.',
    ],
  },

  Switch: {
    use: 'Turns a single setting on or off, taking effect the moment it is toggled.',
    dos: [
      'Label the setting, not the on and off positions.',
      'Give it children, aria-label or aria-labelledby. It will not compile without one.',
    ],
    donts: [
      'Do not use it for a choice that only applies once a form is submitted. That needs Checkbox.',
      'Do not put a Save button beside it. A switch with a Save button is a contradiction.',
    ],
  },

  'Field Label': {
    use: 'Names a form field, with optional supporting copy and a required marker. Every field needs one.',
    dos: [
      'State the required convention once near the form, or add the word Required to the label.',
      'Keep supporting copy to guidance. Format hints and errors belong in FieldHelperText.',
    ],
    donts: [
      'Do not rely on the asterisk alone to communicate that a field is required.',
      'Do not hide the label to save space.',
    ],
  },

  'Field Helper Text': {
    use: 'The line below a form field, carrying either a hint or a validation message.',
    dos: [
      'Say what is wrong and how to fix it, not just that something failed.',
      'Keep the icon with the wording, so an error never depends on colour.',
    ],
    donts: ['Do not put page-level messages here. Those belong in Banner.'],
  },

  Badge: {
    use: 'A small, read-only label showing status, category or count.',
    dos: [
      {
        text: 'Let the words carry the meaning. Intent colour is decoration.',
        show: (
          <>
            <Badge intent="success">Active</Badge>
            <Badge intent="warning">Pending</Badge>
          </>
        ),
      },
      {
        text: 'Pair danger with wording that says what failed.',
        show: <Badge intent="danger">Payment failed</Badge>,
      },
    ],
    donts: [
      {
        text: 'Do not make it clickable. If the user can act on it, use Button at sm.',
        show: <Badge intent="brand">Retry</Badge>,
      },
      {
        text: 'Do not signal an error with colour alone.',
        show: <Badge intent="danger">Payment</Badge>,
      },
    ],
  },

  Avatar: {
    use: 'Identifies a person or an organisation: the author of a comment, the owner of a record, the signed-in user in an app bar.',
    dos: [
      'Pass name. It becomes the image alt text.',
      'Wrap it in IconButton when it is a control, such as an account menu trigger.',
    ],
    donts: [
      'Do not use it for product images or generic thumbnails. Those are not identity and should not be circular.',
      'Do not treat it as a substitute for showing the name.',
    ],
  },

  Card: {
    use: 'Groups content and actions about a single subject into one bounded surface. Good for a collection of comparable items in a grid, or a summary with its own actions.',
    dos: [
      {
        text: 'Prefer outlined where separation matters. Elevated relies on a shadow alone, which disappears in high contrast mode.',
        show: (
          <Card
            variant="outlined"
            title="Haircut and finish"
            body="45 minutes, with Alex."
            className="w-56"
          />
        ),
      },
      'Give an interactive card exactly one primary destination and one accessible name.',
    ],
    donts: [
      {
        text: 'Do not nest a card inside another card.',
        show: (
          <Card variant="outlined" title="This week" className="w-64">
            <Card variant="outlined" title="Haircut and finish" />
          </Card>
        ),
      },
      'Do not use it as a general layout container. A card with no title and no action is a section, and needs no border.',
    ],
  },

  'List Item': {
    use: 'One row representing a record the user can read or open: navigation lists, settings rows, search results, any repeating collection of records.',
    dos: [
      'Mark the selected row with aria-current as well as its tint.',
      'Keep rows at least 48px, which clears the 44px touch target.',
    ],
    donts: [
      'Do not use it for tabular data needing aligned columns. That needs a table row.',
      'Do not use it for a single call to action. That needs Button.',
      'Do not show a chevron on a row that does not navigate. An unfulfilled affordance is worse than none.',
    ],
  },

  Banner: {
    use: 'A persistent, page-level message: a form-wide validation summary, a system status notice, the outcome of a background job.',
    dos: [
      'Leave it until it is dismissed or resolved.',
      'Say what happened and what to do next.',
    ],
    donts: [
      'Do not use it for transient confirmations. Those need a toast.',
      'Do not use it to report one invalid field. That belongs in the field helper text.',
      'Do not reach for danger unless it is a genuine failure. Overuse trains people to ignore it.',
    ],
  },

  Tooltip: {
    use: 'A short clarifying label on hover or focus of another control: naming an IconButton, explaining a truncated value or an unfamiliar term.',
    dos: [
      'Keep it under about ten words.',
      'Fill in IconButton label as well. A tooltip is not an accessible name.',
    ],
    donts: [
      'Do not put essential information in one. Tooltips are unreachable on touch and vanish on any interaction.',
      'Do not put a link or a button inside one.',
    ],
  },

  Modal: {
    use: 'Interrupts the current task to ask for a decision or collect a small amount of input. Modals should be rare.',
    dos: [
      'Give it a title. The title is the accessible name.',
      'Let Escape dismiss it, and return focus to the trigger on close.',
    ],
    donts: [
      'Do not put a long form in one. If the content scrolls, it belongs on its own screen or in a sheet.',
      'Do not nest modals.',
      'Do not use one for information that is not urgent.',
    ],
  },

  Divider: {
    use: 'A one pixel rule separating rows in a list, sections in a form, or groups in a menu, where whitespace alone is not enough.',
    dos: ['Give the group a heading as well. The divider is hidden from assistive technology.'],
    donts: [
      'Do not use it to outline a container. Put a border on the container itself.',
      'Do not rely on it alone to convey grouping.',
    ],
  },

  Spinner: {
    use: 'A short, indeterminate wait: a submitting button, a panel loading its first data, an inline action that has not returned.',
    dos: [
      'Pass the loading state in words, or set the label to null when visible text already says it.',
    ],
    donts: [
      'Do not use it for a wait with known progress. That needs a progress bar.',
      'Do not show one with nothing to read. A spinner on its own tells a screen reader user nothing.',
    ],
  },

  Tabs: {
    use: 'A row of tabs beneath a page header or at the top of a card, switching between peer views.',
    dos: [
      'Name what the tabs switch between. The container is the tab list and needs a group label.',
      'Keep exactly one tab active: never zero, never more than one.',
    ],
    donts: [
      'Do not use tabs for primary app navigation across unrelated destinations. That belongs in AppBar or a nav shell.',
    ],
  },

  Tab: {
    use: 'One item in a horizontal tab bar, switching between sibling views of the same object. Two to five peer sections.',
    dos: ['Let the active tab show its indicator as well as its colour, so it never depends on colour alone.'],
    donts: ['Do not use tabs for sequential steps. Those need a stepper.'],
  },

  'App Bar': {
    use: 'The persistent bar at the top of a screen, carrying the screen title and up to two actions.',
    dos: [
      'Name the screen, not the application.',
      'Give the user a way back, usually an IconButton with its label filled in.',
    ],
    donts: [
      'Do not use it for a heading inside a scrolling page. That needs PageHeader.',
      'Do not put more than two actions in it.',
    ],
  },

  Menu: {
    use: 'A floating surface holding a short list of rows: an open Select, an overflow action list from an IconButton, a context menu.',
    dos: [
      'Set role to match what it holds: menu for actions, listbox for values. The look is identical; what a screen reader announces is not.',
      'Return focus to the trigger when it closes.',
      'Position it so it never covers the control that opened it.',
    ],
    donts: [
      'Do not use it for navigation between top-level destinations.',
      'Do not put more than about ten rows in one. Longer lists need search.',
    ],
  },

  'Menu Item': {
    use: 'One selectable row inside a Menu surface.',
    dos: [
      'Keep labels short.',
      'Pad to 44px on touch. The row is 40px minimum.',
      'Pair the selected tint with the tick, so it never relies on colour alone.',
    ],
    donts: [
      'Do not use it for rows in a page-level list. Those need ListItem.',
      'Do not put controls other than the tick inside one.',
    ],
  },

  'Page Header': {
    use: 'The heading region at the top of a scrolling page: page name, optional description, a primary action and optional tabs.',
    dos: [
      'Use it once per page, at the top of the scroll area.',
      'Let it be the only top-level heading on the page.',
    ],
    donts: [
      'Do not use it as the fixed bar on a mobile screen. That is AppBar. PageHeader scrolls away; AppBar does not.',
    ],
  },

  'Form Section': {
    use: 'A titled group of related form fields, for a form with more than about five fields that splits into meaningful groups.',
    dos: ['Name the group after what it collects, such as Contact details or Delivery address.'],
    donts: [
      'Do not put a single field in a section.',
      'Do not use it for settings that apply immediately. Those need SettingsRowGroup.',
    ],
  },

  'Settings Row Group': {
    use: 'A bounded group of settings rows, each applying immediately.',
    dos: [
      'Give a row a Switch when the setting is a toggle, or leave the chevron when it opens a sub-screen.',
      'Name the set. Screen readers announce it with each row.',
    ],
    donts: [
      'Do not use it for fields that only apply on submit. Those need FormSection.',
      'Do not use it for a plain list of records. That needs ListItem on its own.',
    ],
  },

  'Empty State': {
    use: 'Explains why a list, table or search result is legitimately empty, and offers a way forward.',
    dos: [
      'Say what to do next, not just that nothing is here.',
      'Omit the action when the user genuinely cannot act, such as a filter returning nothing, and tell them to adjust the filter instead.',
    ],
    donts: [
      'Do not use it for loading. That needs Spinner.',
      'Do not use it for errors. That needs Banner.',
      'Do not write it as a failure. An empty state is not one.',
    ],
  },

  'Card Grid': {
    use: 'A wrapping grid of Cards for browsing comparable items that are visual, or need more than a line of description.',
    dos: ['Keep the visual order the same as the reading order. Wrapping layouts read left to right, top to bottom.'],
    donts: [
      'Do not use it for records best compared field by field. That needs a table.',
      'Do not use it for navigation. That needs ListItem.',
    ],
  },

  'Nav Shell': {
    use: 'The outer frame of a mobile screen: a fixed app bar over a scrolling content region.',
    dos: ['Start every new mobile screen with it, so every screen shares the same chrome and the same content bounds.'],
    donts: [
      'Do not use it for desktop layouts. Those need a different shell.',
      'Do not put modal content inside it. A modal sits above the shell.',
    ],
  },

  Illustration: {
    use: 'A picture in a box of a fixed shape: the media area of a Card, the top of an empty state, a figure beside a block of text.',
    dos: [
      'Choose the ratio for the crop rather than the space. 16:9 for scenes and headers, 3:2 and 4:3 for general illustration, 1:1 for thumbnails and grids.',
      'Pass an empty alt when the picture is decorative, and describe it only when losing it would lose information.',
      'Set eager for one above the fold.',
    ],
    donts: [
      'Do not use it for photographs of people. Those want Avatar.',
      'Do not use it for icons. Those want Icon.',
      'Do not round its corners here. Round it where it sits; Card already rounds its media slot.',
    ],
  },

  Icon: {
    use: 'Renders a glyph from the Mothership icon set by name.',
    dos: ['Size it 16, 20, 24 or 32. Those are the only sizes the system uses.'],
    donts: ['Do not let an icon carry meaning on its own. Pair it with words.'],
  },
}
