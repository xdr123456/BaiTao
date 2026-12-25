import SvgIcon from '@/components/SvgIcon'

export const iconUrls = import.meta.glob('./svg/*.svg', {
  eager: true,
  query: '?url',
  import: 'default'
})

export function registerIcons(app) {
  app.component('svg-icon', SvgIcon)
}
