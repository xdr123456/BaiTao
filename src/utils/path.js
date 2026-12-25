export function resolvePath(basePath = '/', routePath = '') {
  if (/^https?:\/\//.test(routePath)) return routePath
  const segments = `${basePath}/${routePath}`.split('/')
  const result = []
  segments.forEach(segment => {
    if (!segment || segment === '.') return
    if (segment === '..') result.pop()
    else result.push(segment)
  })
  return `/${result.join('/')}`
}
