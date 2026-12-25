import { fullText } from '../../lib/site'

export const dynamic = 'force-static'

export function GET() {
  return fullText('en')
}
