import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Limit } from '../types'

const limitsAtom = atom({ plugin: 'usage-limits', key: 'limits' } as const, [] as Limit[])

const LABELS: Record<string, string> = {
  five_hour: 'Сесія (5 год)',
  seven_day: 'Тиждень',
  spend_limit: 'Ліміт витрат',
}

const bar = (pct: number, width = 10): string => {
  const filled = Math.max(0, Math.min(width, Math.round((pct / 100) * width)))
  return '█'.repeat(filled) + '░'.repeat(width - filled)
}

const resetIn = (iso: string | undefined, now: number): string => {
  if (!iso) return ''
  const ms = Date.parse(iso) - now
  if (!Number.isFinite(ms) || ms <= 0) return ''
  const mins = Math.round(ms / 60000)
  const d = Math.floor(mins / 1440)
  const h = Math.floor((mins % 1440) / 60)
  const m = mins % 60
  const txt = d > 0 ? `${d}д ${h}г` : h > 0 ? `${h}г ${m}хв` : `${m}хв`
  return ` · скид. через ${txt}`
}

const color = (pct: number): string => (pct >= 90 ? 'red' : pct >= 70 ? 'yellow' : 'green')

async function store($: EngineInterface, limits: Limit[]): Promise<void> {
  const clean = limits.map(l => ({ kind: l.kind, percentUsed: l.percentUsed, resetsAt: l.resetsAt }))
  await update($, limitsAtom, () => clean)
  const parts = clean
    .filter(l => l.kind in LABELS)
    .map(l => `${l.kind === 'five_hour' ? '5г' : l.kind === 'seven_day' ? 'Тиж' : '$'} ${Math.round(l.percentUsed)}%`)
  $.ui.status(parts.length ? parts.join(' · ') : undefined)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    try {
      const usage = await $.session.usage()
      await store($, usage.rateLimits)
    } catch {}
    return result
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) await store($, e.rateLimits)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const limits = await read($, limitsAtom)
    if (e.props.hasSurvey) return next(e)

    const { Box, Text } = $.ui.resolve(e)
    const now = await $.clock.now()

    if (limits.length === 0) {
      return (
        <Box>
          <Text dimColor>Ліміти Claude: ще немає даних (з'являться після першої відповіді)</Text>
        </Box>
      )
    }

    return (
      <Box flexDirection="column">
        {limits.map(l => (
          <Box key={l.kind}>
            <Text dimColor>{(LABELS[l.kind] ?? l.kind).padEnd(14)} </Text>
            <Text color={color(l.percentUsed)}>{bar(l.percentUsed)} {l.percentUsed}%</Text>
            <Text dimColor>{resetIn(l.resetsAt, now)}</Text>
          </Box>
        ))}
      </Box>
    )
  })
}
