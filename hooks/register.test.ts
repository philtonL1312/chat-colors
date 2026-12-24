import { expect, test } from 'claude-code/testing'

const cases = [
  ['chat-color', 'My chat', 'red', '🔴 My chat'],
  ['chat-color', '🔴 My chat', 'GREEN', '🟢 My chat'],
  ['chat-color', '⚫️ My chat', 'violet', '🟣 My chat'],
  ['chat-color', '🟣 My chat', 'off', 'My chat'],
  ['chat-color', 'My chat', 'pink', undefined],
  ['chat-color', 'My chat', '', undefined],
  ['chat-color', '🔴 My chat', 'red', undefined],
  ['chat-color', '', 'red', undefined],
  ['farbe', 'Mein Chat', 'grün', '🟢 Mein Chat'],
  ['farbe', '🟢 Mein Chat', 'aus', 'Mein Chat'],
] as const

for (const [command, title, args, wanted] of cases) {
  test(`/${command} ${args} on "${title}"`, async ($, on) => {
    let written: unknown
    on('mcp.call', (_, e) => {
      if (e.tool === 'set_session_title') {
        written = e.args?.title
      }

      return {
        value: {
          content: [{ type: 'text', text: JSON.stringify({ title }) }],
          isError: false,
        },
      }
    })

    const { text } = await $.command.run({ command, args } as Parameters<typeof $.command.run>[0])
    expect(written).toBe(wanted)
    expect(typeof text).toBe('string')
  })
}

test('both commands register, and a taken German name does no harm', async ($, on) => {
  const names: string[] = []
  on('command.register', (_, e) => {
    names.push(e.name)
    if (e.name === 'farbe') throw new Error('taken')
    return { value: { command: e.name } }
  })
  let isStarted = false
  on('session.start', (_, e) => {
    isStarted = true
    return { cwd: e.cwd }
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(names).toEqual(['chat-color', 'farbe'])
  expect(isStarted).toBe(true)
})
