import { useTranslate } from '@/i18n/use-translate'
import { SettingsGroup } from '../section-layout/SettingsGroup'
import { PrivacyDiagnosticsSection } from './PrivacyDiagnosticsSection'
import { PRIVACY_SETTING_ANCHORS } from './privacy-search'

export function PrivacyPane(): React.JSX.Element {
  const t = useTranslate()
  return (
    <SettingsGroup id={PRIVACY_SETTING_ANCHORS.overview}>
      <p className="py-2 text-settings-detail text-muted-foreground">
        {t(
          'settings.privacy.localOnly',
          'myorca does not send product analytics or upload diagnostic reports.'
        )}
      </p>
      <PrivacyDiagnosticsSection />
    </SettingsGroup>
  )
}
