import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { Button } from '../src/Button'
import { ButtonGroup } from '../src/ButtonGroup'
import { FileUpload } from '../src/FileUpload'
import { FormErrorSummary } from '../src/FormErrorSummary'
import { Input } from '../src/Input'
import { InputGroup } from '../src/InputGroup'
import { NumberInput } from '../src/NumberInput'
import { PasswordStrengthMeter } from '../src/PasswordStrengthMeter'
import { PinInput } from '../src/PinInput'
import { Slider } from '../src/Slider'
import { TagsInput } from '../src/TagsInput'
import { Toggle } from '../src/Toggle'
import { ToggleGroup, ToggleGroupItem } from '../src/ToggleGroup'
import { TransferList } from '../src/TransferList'

const options = [{ value: 'a', label: 'Gateway' }, { value: 'b', label: 'Backup' }]

describe('form controls share one look (ADR-0014)', () => {
  it.each<[string, ReactElement, () => Element | null]>([
    ['InputGroup', <InputGroup><Input aria-label="Price" /></InputGroup>, () => document.querySelector('.teal-input-group')],
    ['TagsInput', <TagsInput label="Tags" value={[]} onChange={() => {}} />, () => screen.getByRole('textbox').parentElement],
    ['PinInput', <PinInput label="Code" />, () => screen.getAllByRole('textbox')[0] ?? null],
    ['TransferList', <TransferList options={options} aria-label="Services" />, () => screen.getAllByRole('listbox')[0] ?? null],
    ['FileUpload', <FileUpload label="Photo" />, () => screen.getByText(/browse/).parentElement],
  ])('%s is a solid field with the strong outline', (_name, element, find) => {
    render(element)
    expect(find()).toHaveClass('teal-u-border-strong', 'teal-u-bg-field')
  })

  it('a toggle is a control with the strong outline, alone and in a group', () => {
    render(<Toggle>Bold</Toggle>)
    render(<ToggleGroup type="single" aria-label="View"><ToggleGroupItem value="a">List</ToggleGroupItem></ToggleGroup>)
    for (const name of ['Bold', 'List']) expect(screen.getByText(name).closest('button')).toHaveClass('teal-u-border-strong', 'teal-u-bg-control')
  })

  it('a pressed button in a group has the full accent outline of a toggle that is on', () => {
    render(<ButtonGroup><Button variant="secondary" aria-pressed>Week</Button></ButtonGroup>)
    expect(screen.getByRole('group')).toHaveClass('[&_button[aria-pressed=true]]:teal-u-border-primary')
  })

  it('a slider thumb uses the thumb token, so it follows the theme', () => {
    render(<Slider label="Volume" />)
    expect(screen.getByRole('slider')).toHaveClass('teal-u-bg-thumb')
  })

  it('a tags field shows focus while you type, and leaves it to a focused chip', async () => {
    const user = userEvent.setup()
    render(<TagsInput label="Tags" value={['red']} onChange={() => {}} />)
    await user.click(screen.getByRole('textbox'))
    expect(screen.getByRole('textbox').parentElement).toHaveClass('has-[input:focus-visible]:teal-u-shadow-ring')
  })

  it('a file field marks an invalid value on its outline', () => {
    render(<FileUpload label="Photo" aria-invalid />)
    expect(screen.getByText(/browse/).parentElement).toHaveClass('teal-u-border-error')
  })

  it('a long file name shortens instead of widening the field', () => {
    render(<FileUpload label="Photo" value={[{ name: 'long.jpg', size: 1 }]} />)
    const list = screen.getByRole('list')
    expect(list).toHaveClass('teal-u-grid-cols-1')
    expect(list.parentElement).toHaveClass('teal-u-grid-cols-1')
  })

  it('a slider and a meter share one empty track', () => {
    render(<><Slider label="Volume" /><PasswordStrengthMeter password="harbour" /></>)
    expect(document.querySelectorAll('.teal-u-bg-on-surface\\/\\[0\\.16\\]')).toHaveLength(2)
  })

  it('a closed field fades once, with everything in it', () => {
    render(<><TagsInput label="Tags" value={['red']} disabled /><NumberInput label="Copies" disabled /></>)
    expect(screen.getByRole('textbox', { name: 'Tags' }).parentElement).toHaveClass('[&>*]:teal-u-opacity-100')
    expect(screen.getByRole('button', { name: 'Increment' }).parentElement).not.toHaveClass('teal-u-border-strong')
  })

  it('an error summary uses the shared danger tint', () => {
    render(<FormErrorSummary errors={[{ fieldId: 'a', message: 'Enter a name' }]} />)
    expect(document.querySelector('.teal-tint-danger')).toBeInTheDocument()
  })
})
