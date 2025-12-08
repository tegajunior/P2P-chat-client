import { NuxtConfig } from '@nuxt/types'

const config: NuxtConfig = {
  ssr: false,
  head: {
    title: 'P2P Chat',
    meta: [
      { charset: 'utf-8' },
      {
        name: 'viewport',
        content:
          'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover',
      },
    ],
    link: [
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
      },
    ],
  },
  buildModules: ['@nuxt/typescript-build', '@nuxtjs/tailwindcss'],
  css: ['@/assets/css/tailwind.css'],

  plugins: ['~/plugins/socket.ts', '~/plugins/feathers.ts'],
  env: {
    SOCKET_URL: process.env.SOCKET_URL || '',
  },
  build: {
    transpile: [
      '@feathersjs/hooks',
      '@feathersjs/feathers',
      '@feathersjs/transport-commons',
    ],
  },
}

export default config
