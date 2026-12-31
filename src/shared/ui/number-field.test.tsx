import { afterEach, describe, expect, test } from 'bun:test'
import { useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NumberField } from './number-field'
import '@/shared/i18n'

afterEach(cleanup)

function Harness({
  initial = 0,
  ...props
}: { initial?: number } & Omit<
  Parameters<typeof NumberField>[0],
  'value' | 'onChange'
>) {
  const [value, setValue] = useState(initial)
  return (
    <>
      <NumberField id="field" value={value} onChange={setValue} {...props} />
      <output data-testid="value">{String(value)}</output>
    </>
  )
}

function input() {
  return screen.getByRole('textbox') as HTMLInputElement
}

function readValue() {
  return screen.getByTestId('value').textContent
}

/** Focus first, the way a person would, then replace the contents. */
function typeInto(text: string) {
  fireEvent.focus(input())
  fireEvent.change(input(), { target: { value: text } })
}

describe('NumberField', () => {
  test('tabbing in selects the number, so typing replaces it', () => {
    render(<Harness initial={10_000} />)
    fireEvent.focus(input())
    expect(input().value).toBe('10000')
    expect([input().selectionStart, input().selectionEnd]).toEqual([0, 5])
  })

  test('clicking in leaves the caret alone', () => {
    render(<Harness initial={10_000} />)
    fireEvent.pointerDown(input())
    fireEvent.focus(input())
    expect(input().selectionStart).toBe(input().selectionEnd)
  })

  test('groups digits while the field is not focused', () => {
    render(<Harness initial={1_234_567} />)
    expect(input().value).toBe('1,234,567')
  })

  test('drops the grouping on focus so the caret is not fighting commas', () => {
    render(<Harness initial={1_234_567} />)
    fireEvent.focus(input())
    expect(input().value).toBe('1234567')
  })

  test('reports the typed number', () => {
    render(<Harness initial={0} />)
    typeInto('2500')
    expect(readValue()).toBe('2500')
  })

  test('accepts a pasted amount with a currency symbol and separators', () => {
    render(<Harness initial={0} decimals={2} />)
    typeInto('฿1,234.50')
    expect(readValue()).toBe('1234.5')
  })

  test('accepts Thai numerals', () => {
    render(<Harness initial={0} />)
    typeInto('๑๒๓')
    expect(readValue()).toBe('123')
  })

  test('clamps to max', () => {
    render(<Harness initial={5} max={30} />)
    typeInto('99')
    expect(readValue()).toBe('30')
  })

  test('clamps to min instead of going negative', () => {
    render(<Harness initial={5} min={1} />)
    typeInto('-4')
    expect(readValue()).toBe('1')
  })

  test('an emptied field falls back to the minimum, and keeps typing usable', () => {
    render(<Harness initial={20} min={1} />)
    typeInto('')
    expect(readValue()).toBe('1')
    fireEvent.change(input(), { target: { value: '7' } })
    expect(readValue()).toBe('7')
  })

  test('reformats on blur', () => {
    render(<Harness initial={0} decimals={2} />)
    typeInto('9.5')
    fireEvent.blur(input())
    expect(input().value).toBe('9.50')
  })

  test('follows the value when it is changed from outside', () => {
    function Outside() {
      const [value, setValue] = useState(100)
      return (
        <>
          <NumberField value={value} onChange={setValue} />
          <button type="button" onClick={() => setValue(9_000)}>
            set
          </button>
        </>
      )
    }
    render(<Outside />)
    fireEvent.click(screen.getByRole('button', { name: 'set' }))
    expect(input().value).toBe('9,000')
  })

  test('renders the prefix and suffix without putting them in the value', () => {
    render(<Harness initial={12} prefix="฿" suffix="%" />)
    expect(input().value).toBe('12')
    expect(screen.getByText('฿')).toBeDefined()
    expect(screen.getByText('%')).toBeDefined()
  })
})
