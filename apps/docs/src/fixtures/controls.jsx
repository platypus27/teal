import {
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Chip,
  EmptyState,
  Field,
  IconButton,
  Input,
  Kbd,
  Label,
  Link,
  LoadingState,
  Meter,
  PageHeader,
  Progress,
  RadioGroup,
  Select,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  TextArea,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from '@kryv/teal'

/** @type {Array<'primary' | 'secondary' | 'ghost' | 'danger'>} */
const buttonVariants = ['primary', 'secondary', 'ghost', 'danger']
/** @type {Array<'sm' | 'lg' | 'touch'>} */
const buttonSizes = ['sm', 'lg', 'touch']
/** @type {Array<'secondary' | 'ghost' | 'danger'>} */
const iconButtonVariants = ['secondary', 'ghost', 'danger']
/** @type {Array<'neutral' | 'info' | 'success' | 'warning' | 'danger'>} */
const tones = ['neutral', 'info', 'success', 'warning', 'danger']

const icon = <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" />
const options = [
  { value: 'one', label: 'One' },
  { value: 'two', label: 'Two', disabled: true },
]

/**
 * Controls, surfaces and status. Each fixture renders the variants, sizes and states Teal styles
 * differently, so one run tests every rule the component has, at rest and in every pseudo state.
 * @type {Record<string, (cls: (slot?: string) => string) => import('react').ReactNode>}
 */
export const controls = {
  Button: (c) => (
    <>
      {buttonVariants.map((variant) => (
        <Button key={variant} variant={variant} className={c()}>
          {variant}
        </Button>
      ))}
      {buttonSizes.map((size) => (
        <Button key={size} size={size} className={c()}>
          {size}
        </Button>
      ))}
      <Button disabled className={c()}>Disabled</Button>
      <Button loading className={c()}>Loading</Button>
    </>
  ),
  IconButton: (c) => (
    <>
      {iconButtonVariants.map((variant) => (
        <IconButton key={variant} label={variant} variant={variant} className={c()}>{icon}</IconButton>
      ))}
      <IconButton label="Small" size="sm" className={c()}>{icon}</IconButton>
      <IconButton label="Disabled" disabled className={c()}>{icon}</IconButton>
    </>
  ),
  Field: (c) => (
    <>
      <Field label="Name" description="Shown on your profile" className={c()}>
        <Input />
      </Field>
      <Field label="Email" error="Enter an address" required className={c()}>
        <Input />
      </Field>
    </>
  ),
  Label: (c) => <Label className={c()}>Label</Label>,
  Input: (c) => (
    <>
      <Input aria-label="Plain" className={c()} />
      <Input aria-label="Small" size="sm" className={c()} />
      <Input aria-label="Large" size="lg" className={c()} />
      <Input aria-label="Disabled" disabled className={c()} />
      <Input aria-label="Invalid" aria-invalid className={c()} />
      <Input aria-label="Read only" readOnly defaultValue="Read only" className={c()} />
      <Input aria-label="Clearable" clearable defaultValue="Clear me" className={c()} />
      <Input aria-label="Loading" loading className={c()} />
    </>
  ),
  TextArea: (c) => (
    <>
      <TextArea aria-label="Plain" className={c()} />
      <TextArea aria-label="Disabled" disabled className={c()} />
      <TextArea aria-label="Invalid" aria-invalid className={c()} />
    </>
  ),
  Select: (c) => (
    <>
      <Select aria-label="Plain" options={options} className={c()} />
      <Select aria-label="Disabled" options={options} disabled className={c()} />
      <Select aria-label="Open" options={options} defaultOpen className={c()} />
    </>
  ),
  Checkbox: (c) => (
    <>
      <Checkbox label="Unchecked" className={c()} />
      <Checkbox label="Checked" defaultChecked className={c()} />
      <Checkbox label="Mixed" checked="indeterminate" className={c()} />
      <Checkbox label="Disabled" disabled className={c()} />
      <Checkbox label="Invalid" aria-invalid className={c()} />
      <Checkbox variant="card" label="Card" description="A card" className={c()} />
      <Checkbox variant="card" label="Card checked" defaultChecked className={c()} />
      <Checkbox variant="card" label="Card disabled" disabled className={c()} />
    </>
  ),
  Switch: (c) => (
    <>
      <Switch aria-label="Off" className={c()} />
      <Switch aria-label="On" defaultChecked className={c()} />
      <Switch aria-label="Small" size="sm" className={c()} />
      <Switch aria-label="Small on" size="sm" defaultChecked className={c()} />
      <Switch aria-label="Disabled" disabled className={c()} />
      <Switch aria-label="Disabled on" disabled defaultChecked className={c()} />
    </>
  ),
  Badge: (c) => (
    <>
      {tones.map((variant) => (
        <Badge key={variant} variant={variant} className={c()}>{variant}</Badge>
      ))}
    </>
  ),
  Card: (c) => (
    <>
      <Card className={c()}>Plain</Card>
      <Card variant="glass" className={c()}>Glass</Card>
      <Card onClick={() => {}} className={c()}>Interactive</Card>
      <Card onClick={() => {}} disabled className={c()}>Disabled</Card>
    </>
  ),
  CardContent: (c) => <CardContent className={c()}>Content</CardContent>,
  CardDescription: (c) => <CardDescription className={c()}>Description</CardDescription>,
  CardFooter: (c) => <CardFooter className={c()}>Footer</CardFooter>,
  CardHeader: (c) => <CardHeader className={c()}>Header</CardHeader>,
  CardTitle: (c) => <CardTitle className={c()}>Title</CardTitle>,
  Toggle: (c) => (
    <>
      <Toggle aria-label="Off" className={c()}>Off</Toggle>
      <Toggle aria-label="On" defaultPressed className={c()}>On</Toggle>
      <Toggle aria-label="Small" size="sm" className={c()}>Small</Toggle>
      <Toggle aria-label="Disabled" disabled className={c()}>Disabled</Toggle>
    </>
  ),
  ToggleGroup: (c) => (
    <>
      <ToggleGroup type="single" aria-label="Default" defaultValue="a" className={c()}>
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b">B</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="multiple" variant="segmented" aria-label="Segmented" className={c()}>
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b">B</ToggleGroupItem>
      </ToggleGroup>
    </>
  ),
  ToggleGroupItem: (c) => (
    <ToggleGroup type="single" aria-label="Items" defaultValue="a">
      <ToggleGroupItem value="a" className={c()}>A</ToggleGroupItem>
      <ToggleGroupItem value="b" className={c()}>B</ToggleGroupItem>
      <ToggleGroupItem value="c" disabled className={c()}>C</ToggleGroupItem>
    </ToggleGroup>
  ),
  RadioGroup: (c) => (
    <>
      <RadioGroup aria-label="Plain" options={options} defaultValue="one" className={c()} />
      <RadioGroup aria-label="Cards" variant="card" options={options} defaultValue="one" className={c()} />
      <RadioGroup aria-label="Disabled" options={options} disabled className={c()} />
    </>
  ),
  Slider: (c) => (
    <>
      <Slider aria-label="Plain" defaultValue={30} className={c()} />
      <Slider aria-label="Range" defaultValue={[20, 60]} className={c()} />
      <Slider aria-label="Disabled" defaultValue={30} disabled className={c()} />
    </>
  ),
  Chip: (c) => (
    <>
      <Chip label="Plain" className={c()} />
      <Chip label="Selected" selected className={c()} />
      <Chip label="Disabled" disabled className={c()} />
      <Chip label="Removable" onRemove={() => {}} className={c()} />
      <Chip label="Neutral" variant="neutral" className={c()} />
    </>
  ),
  Link: (c) => (
    <>
      <Link href="#inline" className={c()}>Inline</Link>
      <Link href="#standalone" variant="standalone" className={c()}>Standalone</Link>
      <Link href="https://example.com" external className={c()}>External</Link>
    </>
  ),
  Kbd: (c) => <Kbd className={c()}>Ctrl</Kbd>,
  Separator: (c) => (
    <>
      <Separator className={c()} />
      <Separator orientation="vertical" className={c()} />
    </>
  ),
  ButtonGroup: (c) => (
    <>
      <ButtonGroup className={c()}>
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
      <ButtonGroup orientation="vertical" className={c()}>
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    </>
  ),
  Avatar: (c) => (
    <>
      <Avatar name="Ada Lovelace" className={c()} />
      <Avatar name="Grace Hopper" size="sm" className={c()} />
      <Avatar name="Alan Turing" size="lg" className={c()} />
    </>
  ),
  AvatarGroup: (c) => <AvatarGroup names={['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Edsger Dijkstra']} max={3} className={c()} />,
  Spinner: (c) => (
    <>
      <Spinner label="Loading" className={c()} />
      <Spinner label="Small" size="sm" className={c()} />
      <Spinner label="Large" size="lg" className={c()} />
    </>
  ),
  Skeleton: (c) => <Skeleton className={c()} />,
  Progress: (c) => (
    <>
      <Progress label="Bar" value={40} className={c()} />
      <Progress label="Indeterminate" className={c()} />
      <Progress label="Circle" shape="circle" value={40} className={c()} />
      <Progress label="Spinning" shape="circle" className={c()} />
    </>
  ),
  Meter: (c) => (
    <>
      <Meter label="Usage" value={40} className={c()} />
      <Meter label="Full" value={100} className={c()} />
    </>
  ),
  Alert: (c) => (
    <>
      {tones.map((variant) => (
        <Alert key={variant} variant={variant} title={variant} className={c()}>Body</Alert>
      ))}
      <Alert appearance="banner" title="Banner" className={c()}>Body</Alert>
      <Alert appearance="callout" title="Callout" onDismiss={() => {}} className={c()}>Body</Alert>
    </>
  ),
  EmptyState: (c) => (
    <>
      <EmptyState title="Nothing here" description="Add something" action={<Button>Add</Button>} className={c()} />
      <EmptyState title="Not found" status="404" className={c()} />
    </>
  ),
  LoadingState: (c) => <LoadingState label="Loading reports" className={c()} />,
  PageHeader: (c) => <PageHeader title="Reports" subtitle="All of them" actions={<Button>New</Button>} className={c()} />,
}
