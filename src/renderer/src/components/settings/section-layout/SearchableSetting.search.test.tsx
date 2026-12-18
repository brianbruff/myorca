import { describe, expect, it } from 'vitest'
import { getGeneralEditorSearchDescriptors } from '../editor/general-editor-search'
import { getGeneralWorkspaceSearchDescriptors } from '../general/general-search'
import { GENERAL_SETTING_ANCHORS, GENERAL_SETTING_OWNERS } from '../general/general-setting-anchors'
import { resolveGeneralSubPage } from '../general/general-sub-pages'

describe('General setting anchors', () => {
  it('maps every General setting anchor and targetSectionId to its owner sub-page', () => {
    const validOwners = new Set(['folder', 'worktrees', 'open-in', 'editor', null])

    for (const anchor of Object.values(GENERAL_SETTING_ANCHORS)) {
      expect(Object.hasOwn(GENERAL_SETTING_OWNERS, anchor)).toBe(true)
      expect(validOwners.has(GENERAL_SETTING_OWNERS[anchor])).toBe(true)
      if (anchor.startsWith('general-editor-')) {
        expect(resolveGeneralSubPage(anchor)).toBe('editor')
      }
    }

    expect(resolveGeneralSubPage(GENERAL_SETTING_ANCHORS.inlineBlame)).toBe('editor')

    for (const descriptor of [
      ...getGeneralWorkspaceSearchDescriptors(),
      ...getGeneralEditorSearchDescriptors()
    ]) {
      expect(descriptor.entry.targetSectionId).toBe(descriptor.sectionId)
      expect(resolveGeneralSubPage(descriptor.entry.targetSectionId)).toBe(descriptor.page)
      if (descriptor.sectionId !== GENERAL_SETTING_ANCHORS.autoSave) {
        expect(descriptor.page).not.toBeNull()
      }
    }
  })
})
