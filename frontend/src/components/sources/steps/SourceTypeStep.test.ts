import { describe, expect, it } from 'vitest'

import { SUPPORTED_UPLOAD_FILE_TYPES } from '../supported-file-types'


describe('supported upload file types', () => {
  it.each(['image/jpeg', '.jpg', '.jpeg'])('includes %s', (fileType) => {
    expect(SUPPORTED_UPLOAD_FILE_TYPES.split(',')).toContain(fileType)
  })
})
