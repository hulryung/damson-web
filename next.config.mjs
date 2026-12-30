import nextra from 'nextra'

const withNextra = nextra({
  defaultShowCopyCode: true,
  unstable_shouldAddLocaleToLinks: true,
  search: {
    codeblocks: false
  }
})

export default withNextra({
  reactStrictMode: true,
  // Every page is plain files in out/, so hosting needs no server.
  output: 'export',
  i18n: { locales: ['en', 'ko'], defaultLocale: 'en' },
  images: {
    unoptimized: true
  }
})
