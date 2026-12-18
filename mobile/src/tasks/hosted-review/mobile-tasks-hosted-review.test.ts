import { describe, expect, it } from 'vitest'
import type { Translate } from '../../i18n/mobile-i18n'
import {
  GITHUB_CONNECTION_CHANGED,
  GITHUB_DESKTOP_UPDATE_REQUIRED,
  GITHUB_TARGET_CHECK_TIMED_OUT,
  localizeGitHubTargetError
} from '../../source-control/review/github-operations/github-target-invocation'
import { assemblePrSidebarState } from '../../source-control/review/pull-request/pr-sidebar-slice-operations'
import type { PendingHostedStateChange } from '../mobile-tasks-project-workspace-types'
import { jiraFilterLabel } from '../providers/jira/mobile-jira-issue-filters'
import {
  buildPartialRepositoryNotice,
  repositoryCount,
  setupSourceLabel
} from '../repositories/mobile-tasks-repository-presentation'
import {
  formatGitHubPRDelta,
  formatGitHubReviewState,
  getGitHubReviewSummary,
  getHostedStateConfirmLabel,
  getHostedStateConfirmMessage,
  getHostedStateConfirmTitle,
  getLinearPriorityLabel,
  hostedBranchSummary
} from './mobile-tasks-hosted-review'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function lookup(catalog: Record<string, unknown>, key: string): string | undefined {
  let cursor: unknown = catalog
  for (const part of key.split('.')) {
    if (!isRecord(cursor)) {
      return undefined
    }
    cursor = cursor[part]
  }
  return typeof cursor === 'string' ? cursor : undefined
}

function createCatalogTranslator(catalog: Record<string, unknown>): Translate {
  return (key, fallback, options) => {
    const count = typeof options?.count === 'number' ? options.count : undefined
    const pluralKey = count !== undefined ? `${key}_${count === 1 ? 'one' : 'other'}` : key
    const raw =
      lookup(catalog, pluralKey) ??
      (count === 1 && typeof options?.defaultValue_one === 'string'
        ? options.defaultValue_one
        : fallback)
    return raw.replace(/\{\{(\w+)\}\}/g, (_match, name: string) => String(options?.[name] ?? ''))
  }
}

const enT = createCatalogTranslator({})

describe('phone task formatters', () => {
  it('formats hosted review labels in English', () => {
    expect(getLinearPriorityLabel(enT, 1)).toBe('Urgent')
    expect(getLinearPriorityLabel(enT, 9)).toBe('P9')

    expect(formatGitHubReviewState('CHANGES_REQUESTED', enT)).toBe('Changes requested')
    expect(getGitHubReviewSummary({}, enT)).toBe('No reviewers')

    expect(
      formatGitHubPRDelta(
        {
          id: '1',
          type: 'pr',
          number: 7,
          title: 'PR',
          state: 'open',
          url: 'https://example.com/7',
          labels: [],
          updatedAt: '',
          author: null,
          repoId: 'r1',
          repoName: 'orca',
          additions: 10,
          deletions: 2,
          changedFiles: 1
        },
        enT
      )
    ).toBe('+10 -2 1 file')

    const githubPr = {
      key: 'gh:1',
      provider: 'github' as const,
      title: 'PR',
      subtitle: 'orca #7',
      status: 'Open',
      updatedAt: '',
      source: {
        id: '1',
        type: 'pr' as const,
        number: 7,
        title: 'PR',
        state: 'open' as const,
        url: 'https://example.com/7',
        labels: [],
        updatedAt: '',
        author: null,
        repoId: 'r1',
        repoName: 'orca'
      }
    }
    expect(hostedBranchSummary(githubPr, enT)).toEqual({ head: 'unknown head', base: 'base' })

    const closePr: PendingHostedStateChange = {
      source: 'task',
      item: githubPr,
      nextState: 'closed'
    }
    expect(getHostedStateConfirmTitle(closePr, enT)).toBe('Close Pull Request')
    expect(getHostedStateConfirmMessage(closePr, enT)).toBe('Close PR #7?')
    expect(getHostedStateConfirmLabel(closePr, enT)).toBe('Close PR')
  })

  it('formats Jira filters and repository presentation copy', () => {
    expect(jiraFilterLabel(enT, 'reported')).toBe('Reported')

    expect(repositoryCount(1, enT)).toBe('1 repository')
    expect(repositoryCount(3, enT)).toBe('3 repositories')

    expect(buildPartialRepositoryNotice(1, 1, enT)).toBe('1 of 1 repository failed to load.')
    expect(buildPartialRepositoryNotice(2, 5, enT)).toBe('2 of 5 repositories failed to load.')

    expect(setupSourceLabel('orca.yaml', enT)).toBe('orca.yaml')
    expect(setupSourceLabel('legacy', enT)).toBe('local hooks')
  })

  it('localizes GitHub target errors directly and in PR sidebar state', () => {
    expect(localizeGitHubTargetError(GITHUB_CONNECTION_CHANGED, enT)).toBe(
      GITHUB_CONNECTION_CHANGED
    )
    expect(localizeGitHubTargetError(GITHUB_TARGET_CHECK_TIMED_OUT, enT)).toBe(
      GITHUB_TARGET_CHECK_TIMED_OUT
    )
    expect(localizeGitHubTargetError(GITHUB_DESKTOP_UPDATE_REQUIRED, enT)).toBe(
      GITHUB_DESKTOP_UPDATE_REQUIRED
    )
    expect(localizeGitHubTargetError('Other error', enT)).toBeNull()

    const failed = assemblePrSidebarState({
      shown: true,
      review: undefined,
      reviewFailed: true,
      reviewError: new Error(GITHUB_CONNECTION_CHANGED),
      checks: undefined,
      checksFailed: false,
      checksError: null,
      details: undefined,
      detailsFailed: false,
      detailsDemanded: false,
      isGitLabRepo: false,
      gitlabData: undefined,
      gitlabProject: null,
      reviewProvider: 'github',
      t: enT
    })
    expect(failed).toEqual({
      kind: 'error',
      message: GITHUB_CONNECTION_CHANGED
    })
  })
})
