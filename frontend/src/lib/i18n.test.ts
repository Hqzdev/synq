import { afterAll, describe, expect, it } from 'vitest'
import i18n from './i18n'
import { languages, resources, supportedLanguageCodes } from './locales'

describe('i18n languages', () => {
  afterAll(async () => {
    await i18n.changeLanguage('en-US')
  })

  it('registers every language shown in settings', () => {
    expect(supportedLanguageCodes).toEqual(Object.keys(resources))
    expect(languages.map(({ code }) => code).sort()).toEqual(
      [...supportedLanguageCodes].sort(),
    )
  })

  it.each(supportedLanguageCodes)('switches to %s', async code => {
    await i18n.changeLanguage(code)

    expect(i18n.resolvedLanguage).toBe(code)
    expect(i18n.t('simpleUi.notebook.emptyTitle')).toBe(
      resources[code].translation.simpleUi.notebook.emptyTitle,
    )
  })

  it.each(supportedLanguageCodes.filter(code => code !== 'en-US'))(
    '%s has localized copy for the simplified workspace',
    code => {
      expect(resources[code].translation.simpleUi.notebook.emptyTitle).not.toBe(
        resources['en-US'].translation.simpleUi.notebook.emptyTitle,
      )
      expect(resources[code].translation.simpleUi.error.connectionDescription).not.toBe(
        resources['en-US'].translation.simpleUi.error.connectionDescription,
      )
    },
  )
})
