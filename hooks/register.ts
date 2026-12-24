import type { McpToolResult, Register } from 'claude-code'

// The Claude desktop app's own server, which can rename a chat.
const SERVER = 'ccd_session_mgmt'

const COLORS = [
  { dot: '🔴', en: 'red', de: 'rot' },
  { dot: '🟠', en: 'orange', de: 'orange' },
  { dot: '🟡', en: 'yellow', de: 'gelb' },
  { dot: '🟢', en: 'green', de: 'grün' },
  { dot: '🔵', en: 'blue', de: 'blau' },
  { dot: '🟣', en: 'purple', de: 'lila' },
  { dot: '🟤', en: 'brown', de: 'braun' },
  { dot: '⚫', en: 'black', de: 'schwarz' },
  { dot: '⚪', en: 'white', de: 'weiß' },
] as const

const ALIASES: Record<string, string> = {
  violet: 'purple',
  violett: 'purple',
  gruen: 'green',
  weiss: 'white',
}

const OFF = ['off', 'none', 'clear', 'aus', 'weg', 'keine']

type Language = 'en' | 'de'

const TEXTS = {
  en: {
    help: 'Colors',
    remove: 'Remove: /chat-color off',
    unknown: (word: string) => `I don't know "${word}".`,
    noTitle: 'This chat has no name yet. Send a message first.',
    same: (title: string) => `Already set: ${title}`,
    failed: 'Could not rename this chat (this mod needs the Claude desktop app)',
  },
  de: {
    help: 'Farben',
    remove: 'Entfernen: /farbe aus',
    unknown: (word: string) => `„${word}“ kenne ich nicht.`,
    noTitle: 'Dieser Chat hat noch keinen Namen. Schreib zuerst eine Nachricht.',
    same: (title: string) => `Schon so: ${title}`,
    failed: 'Umbenennen ging nicht (dieser Mod braucht die Claude-Desktop-App)',
  },
}

const textOf = (result: McpToolResult) =>
  result.content.map(block => block.text ?? '').join('\n')

/** The title without the color dots at its start. */
const bare = (title: string) => {
  let rest = title.trim()
  let found = COLORS.find(one => rest.startsWith(one.dot))

  while (found !== undefined) {
    rest = rest.slice(found.dot.length).replace(/^\uFE0F/, '').trim()
    found = COLORS.find(one => rest.startsWith(one.dot))
  }

  return rest
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'chat-color',
      description: 'Give this chat a color dot in the sidebar',
      argumentHint: `[${COLORS.map(one => one.en).join('|')}|off]`,
      immediate: true,
    })

    // The German name is an extra: the mod works without it where it is taken.
    try {
      await $.command.register({
        name: 'farbe',
        description: 'Diesem Chat einen Farbpunkt in der Seitenleiste geben',
        argumentHint: `[${COLORS.map(one => one.de).join('|')}|aus]`,
        immediate: true,
      })
    } catch {}

    return next(e)
  })

  for (const [command, language] of [
    ['chat-color', 'en'],
    ['farbe', 'de'],
  ] as const satisfies readonly (readonly [string, Language])[]) {
    on('command.run', { command }, async ($, e) => {
      const t = TEXTS[language]
      const say = (text: string) => ({ text, isTextDisplayOnly: true as const })
      const help = `${t.help}: ${COLORS.map(one => `${one.dot} ${one[language]}`).join(', ')}. ${t.remove}`
      const typed = e.args.trim().toLowerCase().normalize('NFC')
      const word = ALIASES[typed] ?? typed
      const isOff = OFF.includes(word)
      const color = COLORS.find(one => one.en === word || one.de === word)

      if (!isOff && color === undefined) {
        return say(typed === '' ? help : `${t.unknown(typed)} ${help}`)
      }

      try {
        const got = await $.mcp.call(SERVER, 'get_session', { session_id: 'self' })

        if (got.isError) {
          return say(`${t.failed}: ${textOf(got)}`)
        }

        const { title } = JSON.parse(textOf(got)) as { title?: string }
        const name = bare(title ?? '')

        if (name === '') {
          return say(t.noTitle)
        }

        const wanted = color === undefined ? name : `${color.dot} ${name}`

        if (wanted === title) {
          return say(t.same(wanted))
        }

        const set = await $.mcp.call(SERVER, 'set_session_title', {
          session_id: 'self',
          title: wanted,
        })

        return say(set.isError ? `${t.failed}: ${textOf(set)}` : wanted)
      } catch (error) {
        return say(`${t.failed}: ${error instanceof Error ? error.message : String(error)}`)
      }
    })
  }
}
