import { markdownPath, pages } from '../../lib/site'

export const dynamic = 'force-static'

const INTRO = `# Damson

> Damson is a free, open-source (MIT) terminal emulator made only for macOS. It is written in Swift and draws with Metal and CoreText. It focuses on careful Korean (Hangul) input, pixel-by-pixel trackpad scrolling up to 120 Hz, optional proportional text that keeps tables aligned, and tools for running several coding agents such as Claude Code and Codex side by side.

- Requires macOS 13 Ventura or later on Apple silicon. There is no Linux, Windows or Intel release.
- Install: \`brew install --cask hulryung/tap/damson\`, or download https://github.com/hulryung/damson/releases/latest/download/Damson.dmg
- Signed with a Developer ID and notarized by Apple. No account is needed.
- Status: active beta. It does not display inline images (Sixel, Kitty or iTerm2 protocols) and has no tmux control mode.
- Source code: https://github.com/hulryung/damson
- Full text of the English documentation: https://damson.app/llms-full.txt
- 한국어 전체 문서: https://damson.app/llms-ko.txt
- Release highlights: https://damson.app/en/updates
- Demo and visual transcript: https://damson.app/en/effects-tour
`

export function GET() {
  const list = lang => pages(lang).map(p => `- [${p.title}](${p.url}) ([Markdown](https://damson.app${markdownPath(lang, p.route)})): ${p.description}`).join('\n')
  return new Response(`${INTRO}\n## Documentation\n\n${list('en')}\n\n## 한국어 문서\n\n${list('ko')}\n`,
    { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
