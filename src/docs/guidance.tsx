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
import { AppBar } from '../components/AppBar'
import { Avatar } from '../components/Avatar'
import { Badge } from '../components/Badge'
import { Banner } from '../components/Banner'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Checkbox } from '../components/Checkbox'
import { CardGrid } from '../components/CardGrid'
import { Divider } from '../components/Divider'
import { EmptyState } from '../components/EmptyState'
import { FormSection } from '../components/FormSection'
import { Illustration } from '../components/Illustration'
import { ListItem } from '../components/ListItem'
import { Menu, MenuItem } from '../components/Menu'
import { PageHeader } from '../components/PageHeader'
import { FieldHelperText } from '../components/FieldHelperText'
import { FieldLabel } from '../components/FieldLabel'
import { Radio } from '../components/Radio'
import { Select } from '../components/Select'
import { SettingsRowGroup } from '../components/SettingsRowGroup'
import { Spinner } from '../components/Spinner'
import { Tab, Tabs } from '../components/Tabs'
import { Switch } from '../components/Switch'
import { TextField } from '../components/TextField'
import { Tooltip } from '../components/Tooltip'
import { IconButton } from '../components/IconButton'
import { CalendarX, ChevronRight, Search, Sparkles, Trash2 } from 'lucide-react'
import { PageLink } from './pages'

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
  | { text: ReactNode; show?: ReactNode }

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
      {
        text: 'Use Tertiary for low emphasis actions in dense layouts such as table rows and toolbars.',
        show: (
          <>
            <Button variant="tertiary" size="sm">Edit</Button>
            <Button variant="tertiary" size="sm">Duplicate</Button>
          </>
        ),
      },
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
      {
        text: 'Do not show leading or trailing icons while loading, so only the spinner shows.',
        show: (
          <Button variant="primary" loading leadingIcon={<Trash2 size={16} strokeWidth={2} />}>
            Delete
          </Button>
        ),
      },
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
      {
        text: 'Do not use one where you would need a tooltip to explain it. Use Button with a visible label.',
        show: <IconButton label="Enhance" variant="secondary" icon={<Sparkles />} />,
      },
      'Do not treat a tooltip as the name. A tooltip is not an accessible name.',
    ],
  },

  'Text Field': {
    use: 'Collects a single line of freeform text: a name, an email address, a search term, a reference number.',
    dos: [
      { text: 'Give it a visible label.', show: <TextField label="Email address" className="w-56" /> },
      {
        text: 'Use md or lg on touch. sm is 32px, under the 44px minimum.',
        show: <TextField label="Email address" size="lg" className="w-56" />,
      },
    ],
    donts: [
      {
        text: <>Do not use it for choosing from a fixed set of options. That needs <PageLink name="Select" />.</>,
        show: <TextField label="Billing period" placeholder="Monthly or annually" className="w-56" />,
      },
      {
        text: 'Do not replace the label with a placeholder. A placeholder is not a label.',
        show: <TextField placeholder="Email address" className="w-56" />,
      },
    ],
  },

  Checkbox: {
    use: 'Selects any number of options from a set, including none. Also for a standalone opt-in such as accepting terms.',
    dos: [
      {
        text: 'Give every checkbox a visible label, placed beside the box.',
        show: (
          <div className="flex flex-col">
            <Checkbox defaultChecked>Email me about releases</Checkbox>
            <Checkbox>Email me about outages</Checkbox>
          </div>
        ),
      },
      'Let the whole padded row be the target. The box alone is 20px.',
    ],
    donts: [
      {
        text: <>Do not use it for mutually exclusive choices. That needs <PageLink name="Radio" />.</>,
        show: (
          <div className="flex flex-col">
            <Checkbox defaultChecked>Monthly</Checkbox>
            <Checkbox>Annually</Checkbox>
          </div>
        ),
      },
      {
        text: <>Do not use it for a setting that applies the moment it is changed. That needs <PageLink name="Switch" />.</>,
        show: <Checkbox defaultChecked>Push notifications</Checkbox>,
      },
    ],
  },

  Select: {
    use: 'Chooses one option from a list that stays collapsed until opened. For more than about five options, or options familiar enough to pick without seeing them all.',
    dos: [
      'Keep options written as option children. They are read into the list rather than rendered.',
      'Think twice on a form used mostly on a phone. A native select opens the operating system picker, which is easier to use than any list a page can draw.',
      {
        text: 'Reach for it once the list is longer than a handful of options.',
        show: (
          <Select label="Country" defaultValue="uk" className="w-56">
            <option value="uk">United Kingdom</option>
            <option value="ie">Ireland</option>
            <option value="pt">Portugal</option>
            <option value="es">Spain</option>
          </Select>
        ),
      },
    ],
    donts: [
      {
        text: <>Do not use it for two or three options worth comparing at a glance. That needs <PageLink name="Radio" />.</>,
        show: (
          <Select label="Billing period" defaultValue="monthly" className="w-56">
            <option value="monthly">Monthly</option>
            <option value="annually">Annually</option>
          </Select>
        ),
      },
      {
        text: <>Do not use it for freeform input. That needs <PageLink name="TextField" />.</>,
        show: (
          <Select label="How did you hear about us?" defaultValue="other" className="w-56">
            <option value="other">Other, please specify</option>
          </Select>
        ),
      },
    ],
  },

  Radio: {
    use: 'Picks exactly one option from a visible set of two to five, where seeing them all at once helps the decision.',
    dos: [
      'Group them in a fieldset with a legend. They share a group label, and arrow keys move between them rather than Tab.',
      {
        text: 'Have one selected from the start. A radio cannot be unselected by clicking it again.',
        show: (
          <div className="flex flex-col">
            <Radio name="g-radio-do" defaultChecked>Monthly</Radio>
            <Radio name="g-radio-do">Annually</Radio>
          </div>
        ),
      },
      'Let the whole padded row be the target. The control alone is 20px.',
    ],
    donts: [
      {
        text: 'Do not use one for an optional single choice, since it cannot be cleared.',
        show: <Radio name="g-radio-dont">Send me a receipt</Radio>,
      },
      {
        text: <>Do not use radios for more than about five options. That needs <PageLink name="Select" />.</>,
        // Six of twenty-seven, in two columns because one would not fit the
        // frame. The columns are themselves part of the picture: a list that
        // has to be split to fit is a list that stopped being a radio group.
        show: (
          <div className="grid grid-cols-2 gap-x-6">
            <Radio name="g-radio-many" defaultChecked>Austria</Radio>
            <Radio name="g-radio-many">Croatia</Radio>
            <Radio name="g-radio-many">Belgium</Radio>
            <Radio name="g-radio-many">Cyprus</Radio>
            <Radio name="g-radio-many">Bulgaria</Radio>
            <Radio name="g-radio-many">Denmark</Radio>
          </div>
        ),
      },
      {
        text: <>Do not use them for independent choices. Those need <PageLink name="Checkbox" />.</>,
        show: (
          <div className="flex flex-col">
            <Radio name="g-radio-dont2">Email me about releases</Radio>
            <Radio name="g-radio-dont2">Email me about outages</Radio>
          </div>
        ),
      },
    ],
  },

  Switch: {
    use: 'Turns a single setting on or off, taking effect the moment it is toggled.',
    dos: [
      {
        text: 'Label the setting, not the on and off positions.',
        show: <Switch defaultChecked>Push notifications</Switch>,
      },
      'Give it children, aria-label or aria-labelledby. It will not compile without one.',
    ],
    donts: [
      {
        text: <>Do not use it for a choice that only applies once a form is submitted. That needs <PageLink name="Checkbox" />.</>,
        show: <Switch>Agree to the terms</Switch>,
      },
      {
        text: 'Do not put a Save button beside it. A switch with a Save button is a contradiction.',
        show: (
          <div className="flex items-center gap-4">
            <Switch defaultChecked>Push notifications</Switch>
            <Button variant="primary" size="sm">Save</Button>
          </div>
        ),
      },
    ],
  },

  'Field Label': {
    use: 'Names a form field, with optional supporting copy and a required marker. Every field needs one.',
    dos: [
      {
        text: 'State the required convention once near the form, or add the word Required to the label.',
        show: <FieldLabel label="Email address (required)" />,
      },
      {
        text: 'Keep supporting copy to guidance. Format hints and errors belong in FieldHelperText.',
        show: <FieldLabel label="Display name" supporting="Shown on your public profile." />,
      },
    ],
    donts: [
      {
        text: 'Do not rely on the asterisk alone to communicate that a field is required.',
        show: <FieldLabel label="Email address" required />,
      },
      {
        text: 'Do not hide the label to save space.',
        show: <TextField placeholder="Display name" className="w-56" />,
      },
    ],
  },

  'Field Helper Text': {
    use: 'The line below a form field, carrying either a hint or a validation message.',
    dos: [
      {
        text: 'Say what is wrong and how to fix it, not just that something failed.',
        show: <FieldHelperText error>Enter an email address, like alex@example.com.</FieldHelperText>,
      },
      {
        text: 'Keep the icon with the wording, so an error never depends on colour.',
        show: <FieldHelperText error>That card has expired.</FieldHelperText>,
      },
    ],
    donts: [
      {
        text: 'Do not say only that something failed.',
        show: <FieldHelperText error>Invalid.</FieldHelperText>,
      },
      {
        text: 'Do not put page-level messages here. Those belong in Banner.',
        show: (
          <FieldHelperText error>
            We could not reach the payment provider. Try again in a few minutes.
          </FieldHelperText>
        ),
      },
    ],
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
      {
        text: 'Keep the name beside it. An avatar identifies, it does not name.',
        show: (
          <ListItem
            leadingIcon={<Avatar initials="AM" name="Alex Morgan" />}
            title="Alex Morgan"
            subtitle="Commented 2 hours ago"
            className="w-64"
          />
        ),
      },
      'Wrap it in IconButton when it is a control, such as an account menu trigger.',
    ],
    donts: [
      {
        text: 'Do not use it for product images or generic thumbnails. Those are not identity and should not be circular.',
        show: <Avatar initials="HC" name="Haircut and finish" size="lg" />,
      },
      {
        text: 'Do not treat it as a substitute for showing the name.',
        show: (
          <div className="flex gap-2">
            <Avatar initials="AM" name="Alex Morgan" />
            <Avatar initials="JP" name="Jo Patel" />
            <Avatar initials="RS" name="Robin Shah" />
          </div>
        ),
      },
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
      {
        text: 'Do not use it as a general layout container. A card with no title and no action is a section, and needs no border.',
        show: (
          <Card variant="outlined" className="w-56">
            <p className="text-body-sm text-text-secondary">Just some text in a box.</p>
          </Card>
        ),
      },
    ],
  },

  'List Item': {
    use: 'One row representing a record the user can read or open: navigation lists, settings rows, search results, any repeating collection of records.',
    dos: [
      {
        text: 'Mark the selected row with aria-current as well as its tint.',
        show: (
          <div className="w-64">
            <ListItem title="Haircut and finish" subtitle="45 minutes" selected />
            <ListItem title="Colour consultation" subtitle="20 minutes" />
          </div>
        ),
      },
      {
        text: 'Show the chevron when the row opens something.',
        show: (
          <ListItem
            as="button"
            title="Email digest"
            subtitle="Weekly"
            trailingIcon={<ChevronRight size={16} strokeWidth={2} />}
            className="w-64"
          />
        ),
      },
      'Keep rows at least 48px, which clears the 44px touch target.',
    ],
    donts: [
      {
        text: 'Do not use it for tabular data needing aligned columns. That needs a table row.',
        show: (
          <div className="w-72">
            <ListItem title="Haircut and finish" subtitle="45 min" trailing={<span className="text-body-sm text-text-secondary">£38</span>} />
            <ListItem title="Colour" subtitle="20 min" trailing={<span className="text-body-sm text-text-secondary">£120</span>} />
          </div>
        ),
      },
      {
        text: <>Do not use it for a single call to action. That needs <PageLink name="Button" />.</>,
        show: <ListItem as="button" title="Create a booking" className="w-64" />,
      },
      {
        text: 'Do not show a chevron on a row that does not navigate. An unfulfilled affordance is worse than none.',
        show: (
          <ListItem
            title="Member since"
            subtitle="March 2024"
            trailingIcon={<ChevronRight size={16} strokeWidth={2} />}
            className="w-64"
          />
        ),
      },
    ],
  },

  Banner: {
    use: 'A persistent, page-level message: a form-wide validation summary, a system status notice, the outcome of a background job.',
    dos: [
      {
        text: 'Say what happened and what to do next.',
        show: (
          <Banner
            intent="warning"
            title="Two fields need attention"
            body="Check the email address and the card expiry, then submit again."
            className="w-full"
          />
        ),
      },
      'Leave it until it is dismissed or resolved.',
    ],
    donts: [
      {
        text: 'Do not use it for transient confirmations. Those need a toast.',
        show: <Banner intent="success" title="Saved" className="w-full" />,
      },
      {
        text: 'Do not use it to report one invalid field. That belongs in the field helper text.',
        show: <Banner intent="danger" title="Email address is not valid" className="w-full" />,
      },
      {
        text: 'Do not reach for danger unless it is a genuine failure. Overuse trains people to ignore it.',
        show: <Banner intent="danger" title="Your trial ends in 14 days" className="w-full" />,
      },
    ],
  },

  Tooltip: {
    use: 'A short clarifying label on hover or focus of another control: naming an IconButton, explaining a truncated value or an unfamiliar term.',
    dos: [
      {
        text: 'Keep it under about ten words.',
        show: (
          <Tooltip label="Delete this booking" placement="bottom" open>
            <IconButton label="Delete" icon={<Trash2 />} />
          </Tooltip>
        ),
      },
      'Fill in IconButton label as well. A tooltip is not an accessible name.',
    ],
    donts: [
      {
        text: 'Do not put essential information in one. Tooltips are unreachable on touch and vanish on any interaction.',
        show: (
          <Tooltip
            label="Deleting removes the booking and refunds the deposit within five working days."
            placement="bottom"
            open
          >
            <IconButton label="Delete" icon={<Trash2 />} />
          </Tooltip>
        ),
      },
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
    dos: [
      {
        text: 'Use it between rows, where whitespace alone is not enough.',
        show: (
          <div className="w-64">
            <ListItem title="Haircut and finish" subtitle="45 minutes" />
            <Divider />
            <ListItem title="Colour consultation" subtitle="20 minutes" />
          </div>
        ),
      },
      'Give the group a heading as well. The divider is hidden from assistive technology.',
    ],
    donts: [
      {
        text: 'Do not use it to outline a container. Put a border on the container itself.',
        show: (
          <div className="w-64">
            <Divider />
            <ListItem title="Haircut and finish" subtitle="45 minutes" />
            <Divider />
          </div>
        ),
      },
      'Do not rely on it alone to convey grouping.',
    ],
  },

  Spinner: {
    use: 'A short, indeterminate wait: a submitting button, a panel loading its first data, an inline action that has not returned.',
    dos: [
      {
        text: 'Pass the loading state in words, or set the label to null when visible text already says it.',
        show: (
          <div className="flex items-center gap-3">
            <Spinner size="md" label={null} />
            <span className="text-body-sm text-text-secondary">Loading your bookings</span>
          </div>
        ),
      },
      {
        text: 'Use it inside a control that has not returned yet.',
        show: <Button variant="primary" loading>Save changes</Button>,
      },
    ],
    donts: [
      {
        text: 'Do not use it for a wait with known progress. That needs a progress bar.',
        show: (
          <div className="flex items-center gap-3">
            <Spinner size="md" label={null} />
            <span className="text-body-sm text-text-secondary">Uploading, 45% done</span>
          </div>
        ),
      },
      {
        text: 'Do not show one with nothing to read. A spinner on its own tells a screen reader user nothing.',
        show: <Spinner size="md" label={null} />,
      },
    ],
  },

  Tabs: {
    use: 'A row of tabs beneath a page header or at the top of a card, switching between peer views.',
    dos: [
      'Name what the tabs switch between. The container is the tab list and needs a group label.',
      {
        text: 'Keep exactly one tab active: never zero, never more than one.',
        show: (
          <Tabs label="Booking sections" className="w-64">
            <Tab active>Upcoming</Tab>
            <Tab>Past</Tab>
          </Tabs>
        ),
      },
    ],
    donts: [
      {
        text: <>Do not use tabs for primary app navigation across unrelated destinations. That belongs in <PageLink name="AppBar" /> or a nav shell.</>,
        show: (
          <Tabs label="Application areas" className="w-72">
            <Tab active>Bookings</Tab>
            <Tab>Billing</Tab>
            <Tab>Settings</Tab>
          </Tabs>
        ),
      },
    ],
  },

  Tab: {
    use: 'One item in a horizontal tab bar, switching between sibling views of the same object. Two to five peer sections.',
    dos: [
      {
        text: 'Let the active tab show its indicator as well as its colour, so it never depends on colour alone.',
        show: (
          <Tabs label="Booking sections" className="w-56">
            <Tab active>Upcoming</Tab>
            <Tab>Past</Tab>
          </Tabs>
        ),
      },
    ],
    donts: [
      {
        text: 'Do not use tabs for sequential steps. Those need a stepper.',
        show: (
          <Tabs label="Checkout steps" className="w-72">
            <Tab active>1. Details</Tab>
            <Tab>2. Payment</Tab>
            <Tab>3. Confirm</Tab>
          </Tabs>
        ),
      },
    ],
  },

  'App Bar': {
    use: 'The persistent bar at the top of a screen, carrying the screen title and up to two actions.',
    dos: [
      {
        text: 'Name the screen, not the application.',
        show: (
          <AppBar
            title="Bookings"
            trailingAction={<IconButton label="Search" variant="tertiary" icon={<Search />} />}
            className="w-72"
          />
        ),
      },
      'Give the user a way back, usually an IconButton with its label filled in.',
    ],
    donts: [
      {
        text: 'Do not name the application. The user already knows which one they opened.',
        show: <AppBar title="Mothership" className="w-72" />,
      },
      { text: <>Do not use it for a heading inside a scrolling page. That needs <PageLink name="PageHeader" />.</> },
      {
        text: 'Do not put more than two actions in it.',
        show: (
          <AppBar
            title="Bookings"
            trailingAction={
              <div className="flex">
                <IconButton label="Search" variant="tertiary" icon={<Search />} />
                <IconButton label="Delete" variant="tertiary" icon={<Trash2 />} />
                <IconButton label="Enhance" variant="tertiary" icon={<Sparkles />} />
              </div>
            }
            className="w-72"
          />
        ),
      },
    ],
  },

  Menu: {
    use: 'A floating surface holding a short list of rows: an open Select, an overflow action list from an IconButton, a context menu.',
    dos: [
      'Set role to match what it holds: menu for actions, listbox for values. The look is identical; what a screen reader announces is not.',
      {
        text: 'Keep it to a short list of peers.',
        show: (
          <Menu className="w-48">
            <MenuItem>Rename</MenuItem>
            <MenuItem>Duplicate</MenuItem>
            <MenuItem>Delete</MenuItem>
          </Menu>
        ),
      },
      'Return focus to the trigger when it closes.',
      'Position it so it never covers the control that opened it.',
    ],
    donts: [
      {
        text: 'Do not use it for navigation between top-level destinations.',
        show: (
          <Menu className="w-48">
            <MenuItem>Bookings</MenuItem>
            <MenuItem>Billing</MenuItem>
            <MenuItem>Settings</MenuItem>
          </Menu>
        ),
      },
      {
        text: 'Do not put more than about ten rows in one. Longer lists need search.',
        show: (
          <Menu className="h-32 w-48 overflow-hidden">
            <MenuItem>Austria</MenuItem>
            <MenuItem>Belgium</MenuItem>
            <MenuItem>Bulgaria</MenuItem>
            <MenuItem>Croatia</MenuItem>
            <MenuItem>Cyprus</MenuItem>
          </Menu>
        ),
      },
    ],
  },

  'Menu Item': {
    use: 'One selectable row inside a Menu surface.',
    dos: [
      {
        text: 'Pair the selected tint with the tick, so it never relies on colour alone.',
        show: (
          <Menu role="listbox" className="w-48">
            <MenuItem role="option" selected>Monthly</MenuItem>
            <MenuItem role="option">Annually</MenuItem>
          </Menu>
        ),
      },
      'Keep labels short.',
      'Pad to 44px on touch. The row is 40px minimum.',
    ],
    donts: [
      {
        text: 'Do not write a sentence into one. Keep labels short.',
        show: (
          <Menu className="w-56">
            <MenuItem>Delete this booking and refund the deposit</MenuItem>
          </Menu>
        ),
      },
      {
        text: <>Do not use it for rows in a page-level list. Those need <PageLink name="ListItem" />.</>,
        show: (
          <Menu className="w-56">
            <MenuItem>Haircut and finish, 45 minutes</MenuItem>
            <MenuItem>Colour consultation, 20 minutes</MenuItem>
          </Menu>
        ),
      },
      'Do not put controls other than the tick inside one.',
    ],
  },

  'Page Header': {
    use: 'The heading region at the top of a scrolling page: page name, optional description, a primary action and optional tabs.',
    dos: [
      {
        text: 'Use it once per page, at the top of the scroll area.',
        show: (
          <PageHeader
            title="Bookings"
            subtitle="Everything scheduled across your team."
            actions={<Button variant="primary" size="sm">New booking</Button>}
            className="w-80"
          />
        ),
      },
      'Let it be the only top-level heading on the page.',
    ],
    donts: [
      {
        text: <>Do not use it as the fixed bar on a mobile screen. That is <PageLink name="AppBar" />. PageHeader scrolls away; AppBar does not.</>,
        show: <PageHeader title="Bookings" className="w-72" />,
      },
    ],
  },

  'Form Section': {
    use: 'A titled group of related form fields, for a form with more than about five fields that splits into meaningful groups.',
    dos: [
      {
        text: 'Name the group after what it collects, such as Contact details or Delivery address.',
        show: (
          <FormSection title="Contact details" className="w-64">
            <TextField label="Full name" />
            <TextField label="Email address" />
          </FormSection>
        ),
      },
    ],
    donts: [
      {
        text: 'Do not put a single field in a section.',
        show: (
          <FormSection title="Email" className="w-64">
            <TextField label="Email address" />
          </FormSection>
        ),
      },
      { text: <>Do not use it for settings that apply immediately. Those need <PageLink name="SettingsRowGroup" />.</> },
    ],
  },

  'Settings Row Group': {
    use: 'A bounded group of settings rows, each applying immediately.',
    dos: [
      {
        text: 'Give a row a Switch when the setting is a toggle, or leave the chevron when it opens a sub-screen.',
        show: (
          <SettingsRowGroup label="Notifications" className="w-72">
            <ListItem
              title="Push notifications"
              subtitle="On this device"
              trailing={<Switch defaultChecked className="py-0" aria-label="Push notifications" />}
            />
            <ListItem
              as="button"
              title="Email digest"
              subtitle="Weekly"
              trailingIcon={<ChevronRight size={16} strokeWidth={2} />}
            />
          </SettingsRowGroup>
        ),
      },
      'Name the set. Screen readers announce it with each row.',
    ],
    donts: [
      {
        text: <>Do not use it for fields that only apply on submit. Those need <PageLink name="FormSection" />.</>,
        show: (
          <SettingsRowGroup label="Contact details" className="w-72">
            <ListItem title="Full name" trailing={<TextField className="w-32" />} />
          </SettingsRowGroup>
        ),
      },
      {
        text: <>Do not use it for a plain list of records. That needs <PageLink name="ListItem" /> on its own.</>,
        show: (
          <SettingsRowGroup label="Bookings" className="w-72">
            <ListItem title="Haircut and finish" subtitle="Tomorrow, 10:00" />
            <ListItem title="Colour consultation" subtitle="Friday, 14:30" />
          </SettingsRowGroup>
        ),
      },
    ],
  },

  'Empty State': {
    use: 'Explains why a list, table or search result is legitimately empty, and offers a way forward.',
    dos: [
      {
        text: 'Say what to do next, not just that nothing is here.',
        show: (
          <EmptyState
            icon={<CalendarX size={24} strokeWidth={2} />}
            title="Nothing booked yet"
            description="Add your first booking and it will show up here."
            action={<Button variant="primary" size="sm">New booking</Button>}
            className="w-72"
          />
        ),
      },
      {
        text: 'Omit the action when the user genuinely cannot act, such as a filter returning nothing, and tell them to adjust the filter instead.',
        show: (
          <EmptyState
            icon={<Search size={24} strokeWidth={2} />}
            title="No bookings match those filters"
            description="Try widening the date range."
            className="w-72"
          />
        ),
      },
    ],
    donts: [
      {
        text: 'Do not write it as a failure. An empty state is not one.',
        show: <EmptyState title="Error: no results" className="w-72" />,
      },
      {
        text: <>Do not use it for loading. That needs <PageLink name="Spinner" />.</>,
        show: <EmptyState title="Loading your bookings" className="w-72" />,
      },
      { text: <>Do not use it for errors. That needs <PageLink name="Banner" />.</> },
    ],
  },

  'Card Grid': {
    use: 'A wrapping grid of Cards for browsing comparable items that are visual, or need more than a line of description.',
    dos: [
      {
        text: 'Keep the visual order the same as the reading order. Wrapping layouts read left to right, top to bottom.',
        show: (
          <CardGrid minCardWidth={130} className="w-80">
            <Card variant="outlined" title="Haircut" body="45 minutes" />
            <Card variant="outlined" title="Colour" body="20 minutes" />
          </CardGrid>
        ),
      },
    ],
    donts: [
      {
        text: <>Do not use it for navigation. That needs <PageLink name="ListItem" />.</>,
        show: (
          <CardGrid minCardWidth={130} className="w-80">
            <Card variant="outlined" title="Bookings" />
            <Card variant="outlined" title="Billing" />
          </CardGrid>
        ),
      },
      {
        text: 'Do not use it for records best compared field by field. That needs a table.',
        show: (
          <CardGrid minCardWidth={130} className="w-80">
            <Card variant="outlined" title="£38" body="45 min, Tuesday" />
            <Card variant="outlined" title="£120" body="20 min, Friday" />
          </CardGrid>
        ),
      },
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
      {
        text: 'Choose the ratio for the crop rather than the space. 16:9 for scenes and headers, 3:2 and 4:3 for general illustration, 1:1 for thumbnails and grids.',
        show: (
          <div className="flex items-start gap-3">
            <Illustration ratio="16:9" alt="" className="w-32" />
            <Illustration ratio="1:1" alt="" className="w-20" />
          </div>
        ),
      },
      'Pass an empty alt when the picture is decorative, and describe it only when losing it would lose information.',
      {
        text: 'Let Card round it. Illustration keeps square corners so it never has to know what it is inside.',
        show: (
          <Card
            variant="outlined"
            media={<Illustration ratio="16:9" alt="" />}
            title="Scheduled maintenance"
            className="w-56"
          />
        ),
      },
      'Set eager for one above the fold.',
    ],
    donts: [
      'Do not use it for photographs of people. Those want Avatar.',
      'Do not use it for icons. Those want Icon.',
      {
        text: 'Do not round its corners here. Round it where it sits; Card already rounds its media slot.',
        show: <Illustration ratio="16:9" alt="" className="w-48 rounded-xl" />,
      },
    ],
  },

  Icon: {
    use: 'Renders a glyph from the Mothership icon set by name.',
    dos: [
      {
        text: 'Pair it with words wherever it carries meaning.',
        show: <Button variant="secondary" leadingIcon={<Trash2 size={16} strokeWidth={2} />}>Delete</Button>,
      },
      {
        text: 'Size it 16, 20, 24 or 32. Those are the only sizes the system uses.',
        show: (
          <div className="flex items-end gap-4 text-icon-default">
            <Trash2 size={16} strokeWidth={2} />
            <Trash2 size={24} strokeWidth={2} />
            <Trash2 size={32} strokeWidth={2} />
          </div>
        ),
      },
    ],
    donts: [
      {
        text: 'Do not let an icon carry meaning on its own. Pair it with words, or use IconButton, which requires a label.',
        show: <Trash2 size={24} strokeWidth={2} />,
      },
    ],
  },
}
