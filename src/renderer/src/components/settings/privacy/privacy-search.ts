import { translate } from '@/i18n/i18n'
import { translateSearchKeyword } from '../search/settings-search-keywords'
import { createLocalizedCatalog } from '@/i18n/localized-catalog'

export const PRIVACY_SETTING_ANCHORS = {
  overview: 'privacy-overview',
  diagnostics: 'privacy-diagnostics'
} as const

export const getPrivacyPaneSearchEntries = createLocalizedCatalog(() => [
  {
    targetSectionId: PRIVACY_SETTING_ANCHORS.overview,
    title: translate('auto.components.settings.privacy.search.a966af0840', 'Privacy & telemetry'),
    description: translate(
      'auto.components.settings.privacy.search.aa3b794c17',
      'Product analytics and diagnostic uploads are disabled.'
    ),
    keywords: [
      ...translateSearchKeyword('auto.components.settings.privacy.search.77d3180def', 'telemetry'),
      ...translateSearchKeyword('auto.components.settings.privacy.search.4104f6f0f3', 'analytics')
    ]
  },
  {
    targetSectionId: PRIVACY_SETTING_ANCHORS.diagnostics,
    title: translate('auto.components.settings.privacy.search.6d258d2ed6', 'Diagnostics'),
    description: translate(
      'auto.components.settings.privacy.search.8b08f32366',
      'Create and review local diagnostic files.'
    )
  }
])
