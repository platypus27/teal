import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from './cn'
import { checkRowClasses, popupClasses, popupPlacement, rowClasses, rowDisabledClasses, rowHighlightClasses, rowMarkClasses } from './layer-classes'
import { fieldVariants } from './Input'
import { isAriaTrue, mergeDescriptionIds, useFormSemantics } from './form-semantics'

export const selectPopupClasses = cn(
  popupClasses,
  'teal-u-max-h-[var(--radix-select-content-available-height)] teal-u-min-w-[var(--radix-select-trigger-width)] teal-u-max-w-[var(--radix-select-content-available-width)] teal-u-overflow-hidden',
)

export const selectRowClasses = cn(
  'teal-focus-ring teal-focus-inset',
  rowClasses,
  checkRowClasses,
  rowHighlightClasses,
  rowDisabledClasses,
)

export interface SelectOption {
  /** Prevents the option from being selected. */
  disabled?: boolean
  /** Visible label of the option. */
  label: ReactNode
  /** Text used for typeahead and screen readers when the label is not a string. */
  textValue?: string
  /** Value reported when the option is selected. */
  value: string
}

export interface SelectProps extends Omit<ComponentPropsWithoutRef<typeof SelectPrimitive.Root>, 'children'> {
  'aria-describedby'?: string
  /** Accessible name when there is no visible label. */
  'aria-label'?: string
  /** Marks the trigger invalid for form validation and screen readers. */
  'aria-invalid'?: boolean | 'false' | 'true'
  /** Explicit id; otherwise Field or an internal id is used. */
  id?: string
  className?: string
  /** Options rendered in the listbox. */
  options: SelectOption[]
  /** Text shown when no value is selected. */
  placeholder?: ReactNode
  /** Size of the trigger button. */
  size?: 'sm' | 'md' | 'lg'
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    'aria-describedby': describedBy,
    'aria-label': ariaLabel,
    'aria-invalid': invalid,
    autoComplete,
    className,
    defaultOpen,
    defaultValue,
    dir,
    disabled,
    id,
    name,
    onOpenChange,
    onValueChange,
    open,
    options,
    placeholder = 'Select an option',
    required,
    size,
    value,
  },
  ref,
) {
  const semantics = useFormSemantics({
    id,
    invalid: isAriaTrue(invalid),
    prefix: 'teal-select',
    required,
  })
  return (
    <SelectPrimitive.Root
      {...(required !== undefined || semantics.required ? { required: semantics.required } : {})}
      {...(value !== undefined ? { value } : {})}
      {...(defaultValue !== undefined ? { defaultValue } : {})}
      {...(onValueChange ? { onValueChange } : {})}
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      {...(onOpenChange ? { onOpenChange } : {})}
      {...(disabled !== undefined ? { disabled } : {})}
      {...(name !== undefined ? { name } : {})}
      {...(dir !== undefined ? { dir } : {})}
      {...(autoComplete !== undefined ? { autoComplete } : {})}
    >
      <SelectPrimitive.Trigger
        ref={ref}
        id={semantics.controlId}
        aria-label={ariaLabel}
        aria-invalid={invalid ?? (semantics.invalid || undefined)}
        aria-describedby={mergeDescriptionIds(describedBy, semantics.descriptionId, semantics.errorId)}
        className={cn(
          fieldVariants({ size }),
          'teal-u-flex teal-u-items-center teal-u-justify-between teal-u-gap-2 teal-u-text-start data-[placeholder]:teal-u-text-on-surface-variant',
          className,
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown aria-hidden="true" className="teal-u-size-[var(--teal-icon-sm)] teal-u-shrink-0 teal-u-text-on-surface-variant" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          {...popupPlacement}
          className={selectPopupClasses}
        >
          <SelectPrimitive.Viewport className="teal-u-p-[5px]">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className={selectRowClasses}
                {...(option.disabled !== undefined ? { disabled: option.disabled } : {})}
                {...(option.textValue || typeof option.label === 'string'
                  ? { textValue: option.textValue ?? String(option.label) }
                  : {})}
              >
                <span className={rowMarkClasses}>
                  <SelectPrimitive.ItemIndicator>
                    <Check aria-hidden="true" strokeWidth={2.5} className="teal-u-size-[var(--teal-icon-sm)]" />
                  </SelectPrimitive.ItemIndicator>
                </span>
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
})
