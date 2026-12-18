import { describe, expect, it } from 'vitest'
import { buildSettingsNavigationMetadata } from '@/components/settings/navigation/useSettingsNavigationMetadata'
import { SETTINGS_PAGES } from '@/components/settings/navigation/settings-pages'
import { buildCmdJSettingsResults, rankCmdJMiddleResults } from './palette-results'

describe('Cmd+J settings results', () => {
  it('opens the single DeepSeek provider result for its balance row wording', () => {
    const sections = buildSettingsNavigationMetadata({
      isMac: true,
      isWindows: false,
      isWebClient: false,
      repos: []
    })
    const settingsResults = buildCmdJSettingsResults(sections)
    const deepSeekId = 'settings:accounts:accounts-deepseek'

    expect(settingsResults.filter((result) => result.id === deepSeekId)).toHaveLength(1)
    const [top] = rankCmdJMiddleResults({
      query: 'account balance',
      settingsResults,
      actionResults: []
    })
    expect(top).toMatchObject({ id: deepSeekId, qualityClass: 'exact-intent' })
  })

  it('finds each grouped Settings page by its sidebar title', () => {
    const sections = buildSettingsNavigationMetadata({
      isMac: true,
      isWindows: false,
      isWebClient: false,
      repos: []
    })
    const settingsResults = buildCmdJSettingsResults(sections)
    const sectionIds = new Set(sections.map((section) => section.id))
    for (const page of SETTINGS_PAGES.filter((p) => p.members.some((id) => sectionIds.has(id)))) {
      const results = rankCmdJMiddleResults({
        query: page.titleDefault,
        settingsResults,
        actionResults: []
      })
      const hit = results.find(
        (result) =>
          result.kind === 'settings' &&
          result.qualityClass === 'exact-intent' &&
          page.members.includes(result.sectionId)
      )
      expect(hit, page.titleDefault).toBeDefined()
    }
  })
})
