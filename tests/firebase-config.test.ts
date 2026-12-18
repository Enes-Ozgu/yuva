import { describe, expect, it } from 'vitest'
import { isEmulatorEnabled } from '~/utils/firebase-config'

describe('isEmulatorEnabled', () => {
  it.each([true, 'true', 'TRUE', 'True', '  true  ', '1', ' 1 ', 1])(
    'etkin değeri doğru kabul eder: %j',
    (value) => {
      expect(isEmulatorEnabled(value)).toBe(true)
    },
  )

  it.each([false, 'false', 'FALSE', '', '   ', undefined, null, '0', 0, 'yes', 2, {}])(
    'etkin olmayan değeri yanlış kabul eder: %j',
    (value) => {
      expect(isEmulatorEnabled(value)).toBe(false)
    },
  )
})
