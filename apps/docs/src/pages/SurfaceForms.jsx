import { useState } from 'react'
import { Bold, Grid2x2, Italic, List } from 'lucide-react'
import {
  Button,
  ButtonGroup,
  Card,
  Combobox,
  CurrencyInput,
  DatePicker,
  Editable,
  Field,
  FileUpload,
  FormErrorSummary,
  Input,
  InputAddon,
  InputGroup,
  MaskedInput,
  NumberInput,
  PasswordStrengthMeter,
  PhoneInput,
  PinInput,
  Rating,
  RichTextEditor,
  Slider,
  TagsInput,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  TransferList,
} from '@kryv/teal'

/** Form controls in their states, on solid cards. All data is made up. */

const options = [
  { value: 'gateway', label: 'Gateway' },
  { value: 'backup', label: 'Nightly backup of the photo library' },
  { value: 'search', label: 'Search', disabled: true },
  { value: 'relay', label: 'Mail relay' },
]
const longFile = [new File(['harbour'], 'harbour-at-dawn-with-a-rather-long-file-name-from-the-camera.jpg', { type: 'image/jpeg' })]
const column = 'grid w-[24rem] max-w-[calc(100vw-5rem)] content-start gap-5'

function Tags() {
  const [tags, setTags] = useState(['photos', 'backup'])
  return <TagsInput label="Tags" value={tags} onChange={setTags} placeholder="Add a tag" />
}

function View() {
  const [view, setView] = useState('list')
  return <ToggleGroup type="single" variant="segmented" aria-label="View" value={view} onValueChange={setView} options={[{ value: 'list', label: 'List', icon: <List /> }, { value: 'grid', label: 'Grid', icon: <Grid2x2 /> }, { value: 'map', label: 'Map', disabled: true }]} />
}

/** @type {Record<string, import('react').ReactNode>} */
export const forms = {
  'field-controls': (
    <Card>
      <div className={column}>
        {/** @type {const} */ (['sm', 'md', 'lg']).map((size) => (
          <div key={size} className="grid gap-2">
            <Input size={size} aria-label={`Key ${size}`} type="password" defaultValue="harbour" />
            <Input size={size} aria-label={`Search ${size}`} clearable defaultValue="harbour" />
            <Input size={size} aria-label={`Lookup ${size}`} loading defaultValue="harbour" />
          </div>
        ))}
        <Combobox aria-label="Service" options={options} />
        <DatePicker label="Due" />
      </div>
    </Card>
  ),
  'form-fields': (
    <Card>
      <div className={column}>
        <InputGroup><InputAddon position="leading">https://</InputAddon><Input aria-label="Address" defaultValue="harbour.example" /></InputGroup>
        <InputGroup><Input aria-label="Weight" aria-invalid defaultValue="-4" /><InputAddon position="trailing">kg</InputAddon></InputGroup>
        <NumberInput label="Copies to keep" defaultValue={3} min={0} max={3} description="Three at most." />
        <Field label="Limit" error="Enter a limit."><NumberInput /></Field>
        <CurrencyInput label="Budget" defaultValue={1250} currency="EUR" />
        <PhoneInput label="Phone" defaultValue="+14155552671" />
        <MaskedInput label="Card" mask="9999 9999" placeholder="0000 0000" />
        <CurrencyInput label="Closed budget" defaultValue={80} currency="EUR" disabled />
      </div>
    </Card>
  ),
  'form-choices': (
    <Card>
      <div className={column}>
        <PinInput label="Code" defaultValue="4821" />
        <Tags />
        <Slider label="Volume" defaultValue={40} description="Of the hall speaker." />
        <Slider label="Night hours" range defaultValue={[20, 70]} />
        <Slider label="Locked" defaultValue={60} disabled />
        <div className="flex flex-wrap items-center gap-2"><Toggle defaultPressed><Bold className="size-4" />Bold</Toggle><Toggle><Italic className="size-4" />Italic</Toggle><Toggle disabled>Closed</Toggle><Toggle size="sm">Small</Toggle></div>
        <ToggleGroup type="multiple" defaultValue={['mon']} aria-label="Days"><ToggleGroupItem value="mon">Mon</ToggleGroupItem><ToggleGroupItem value="tue">Tue</ToggleGroupItem><ToggleGroupItem value="wed" disabled>Wed</ToggleGroupItem></ToggleGroup>
        <View />
        <ButtonGroup aria-label="Align"><Button variant="secondary" aria-pressed>Left</Button><Button variant="secondary">Centre</Button><Button variant="secondary">Right</Button></ButtonGroup>
        <Rating label="Quality" defaultValue={3} />
        <PasswordStrengthMeter password="harbour-dawn-7" />
      </div>
    </Card>
  ),
  'form-long': (
    <Card>
      <div className={column}>
        <FormErrorSummary errors={[{ fieldId: 'a', label: 'Name', message: 'Enter a name.' }, { fieldId: 'b', message: 'Choose a day for the nightly backup of the photo library.' }]} />
        <FileUpload label="Photos" description="Up to 10 MB each." />
        <FileUpload label="Contract" aria-invalid />
        <Editable label="Album name" defaultValue="Harbour at dawn" />
        <RichTextEditor label="Notes" defaultValue={'**Backup** ran at _02:14_.'} rows={3} />
      </div>
    </Card>
  ),
  'form-states': (
    <Card>
      <div className={column}>
        <PinInput label="Closed code" defaultValue="4821" disabled />
        <TagsInput label="Closed tags" value={['photos', 'backup']} disabled />
        <TagsInput label="Many tags" value={['photos', 'backup', 'a tag with a rather long name', 'harbour', 'thumbnails']} />
        <NumberInput label="Closed copies" defaultValue={3} disabled />
        <Rating label="Average quality" value={4} readOnly />
        <ToggleGroup type="single" variant="segmented" size="sm" aria-label="Range" defaultValue="day" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }]} />
        <FileUpload label="Documents" value={longFile} />
        <FileUpload label="Closed documents" disabled />
        <TransferList aria-label="Empty choice" options={options.slice(0, 1)} />
      </div>
    </Card>
  ),
  'transfer-list': <Card><div className="w-[34rem] max-w-[calc(100vw-5rem)]"><TransferList aria-label="Services" options={options} defaultValue={['relay']} /></div></Card>,
}
