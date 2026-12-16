import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const srcDir = join(here, '..')
const sonidoCss = join(here, '../../node_modules/@juninmd/sonido/dist/css')

const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true })
  .flatMap((entry) => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)])

describe('CSS do Sonido', () => {
  it('importa o CSS de cada componente do Sonido usado no app', () => {
    const used = new Set<string>()
    for (const file of walk(srcDir).filter((path) => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path))) {
      for (const match of readFileSync(file, 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*'@juninmd\/sonido'/g)) {
        for (const part of match[1]!.split(',')) {
          const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]!.trim()
          if (name && !part.trim().startsWith('type ') && existsSync(join(sonidoCss, `${name}.css`))) used.add(name)
        }
      }
    }
    const stylesheet = readFileSync(join(srcDir, 'index.css'), 'utf8')
    const missing = [...used].filter((name) => !stylesheet.includes(`@juninmd/sonido/css/${name}.css`))
    expect(used.size).toBeGreaterThan(0)
    expect(missing).toEqual([])
  })
})
