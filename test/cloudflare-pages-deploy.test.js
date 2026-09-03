const assert = require('node:assert/strict')
const childProcess = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const root = path.resolve(__dirname, '..')

test('package exposes a Cloudflare Pages build that does not create cPanel zip output', () => {
  const pkg = JSON.parse(readProjectFile('package.json'))

  assert.equal(
    pkg.scripts['build:pages'],
    'npm run assets:manifest && vite build && npm run prerender && npm run csp:hashes'
  )
  assert.doesNotMatch(pkg.scripts['build:pages'], /package:dist/)
  assert.match(pkg.scripts.build, /package:dist/)
})

test('package exposes a Pages smoke command for deployed previews', () => {
  const pkg = JSON.parse(readProjectFile('package.json'))
  const smoke = readProjectFile('scripts/smoke-test.js')

  assert.equal(pkg.scripts['smoke:pages'], 'node scripts/smoke-test.js')
  assert.match(smoke, /require\('https'\)/)
  assert.match(smoke, /getHttpClient/)
})

test('production deploy command targets the branch connected to spaceddf.xyz', () => {
  const pkg = JSON.parse(readProjectFile('package.json'))
  const docs = readProjectFile('docs/cloudflare-rental-deployment.md')

  assert.equal(
    pkg.scripts['deploy:pages'],
    'npm run build:pages && npx wrangler pages deploy dist --project-name space-ddf-home --branch space-ddf --commit-dirty=true'
  )
  assert.match(docs, /npm run deploy:pages/)
  assert.match(docs, /프로덕션 브랜치 `space-ddf`/)
  assert.doesNotMatch(docs, /wrangler pages deploy dist --project-name space-ddf-home`/)
})

test('Cloudflare Pages rental backend documents D1 binding and migration setup', () => {
  const wranglerExample = readProjectFile('wrangler.pages.example.jsonc')
  const docs = readProjectFile('docs/cloudflare-rental-deployment.md')

  assert.match(wranglerExample, /pages_build_output_dir/)
  assert.match(wranglerExample, /"binding":\s*"DB"/)
  assert.match(wranglerExample, /"database_name":\s*"space-ddf-rentals"/)
  assert.match(wranglerExample, /"migrations_dir":\s*"migrations"/)
  assert.doesNotMatch(wranglerExample, /ADMIN_ACCESS/)
  assert.match(wranglerExample, /"MANAGE_AUTH_USER":\s*"ddf"/)
  assert.match(wranglerExample, /"TURNSTILE_EXPECTED_HOSTNAME":\s*"spaceddf\.xyz"/)
  assert.doesNotMatch(wranglerExample, /MANAGE_AUTH_PASSWORD/)
  assert.doesNotMatch(wranglerExample, /MANAGE_AUTH_SECRET/)
  assert.match(docs, /GOOGLE_CALENDAR_ICAL_URL/)
  assert.match(docs, /\/api\/calendar\/google/)
  assert.match(docs, /Google/)
  assert.match(docs, /space\.ddf@gmail\.com/)
  assert.doesNotMatch(docs, /ADMIN_ACCESS_BYPASS/)
  assert.match(docs, /MANAGE_AUTH_PASSWORD/)
  assert.match(docs, /MANAGE_AUTH_SECRET/)
  assert.match(docs, /wrangler d1 create space-ddf-rentals/)
  assert.match(docs, /wrangler d1 migrations apply space-ddf-rentals --remote/)
  assert.match(docs, /\/admin/)
  assert.doesNotMatch(docs.replaceAll('/api/manage', ''), /\/manage(?:\/|\b)/)
  assert.match(docs, /\/api\/manage\/\*/)
})

test('local Cloudflare secrets files stay out of git', () => {
  const gitignore = readProjectFile('.gitignore')

  assert.match(gitignore, /\.dev\.vars/)
})

test('Cloudflare operations runbook protects public rental and admin login posts', () => {
  const runbook = readProjectFile('docs/cloudflare-security-operations.md')
  assert.match(runbook, /POST \/api\/rentals\/requests/)
  assert.match(runbook, /5 requests per client IP per 10 minutes/)
  assert.match(runbook, /Block for 10 minutes/)
  assert.match(runbook, /POST \/admin/)
  assert.match(runbook, /10 requests per client IP per 10 minutes/)
  assert.match(runbook, /Block for 30 minutes/)
  assert.match(runbook, /HTTP 429/)
  assert.match(runbook, /not represented in `wrangler\.jsonc`/)
  assert.match(runbook, /disposable test IP/)
})

test('Pages production config enables the password-protected manage surface', () => {
  const wranglerConfig = readProjectFile('wrangler.jsonc')

  assert.doesNotMatch(wranglerConfig, /ADMIN_ACCESS/)
  assert.match(wranglerConfig, /"MANAGE_AUTH_USER":\s*"ddf"/)
  assert.match(wranglerConfig, /"TURNSTILE_EXPECTED_HOSTNAME":\s*"spaceddf\.xyz"/)
  assert.doesNotMatch(wranglerConfig, /MANAGE_AUTH_PASSWORD/)
  assert.doesNotMatch(wranglerConfig, /MANAGE_AUTH_SECRET/)
})

test('Pages config binds the fixed rental notification destination', () => {
  const wranglerConfig = readProjectFile('wrangler.jsonc')
  const wranglerExample = readProjectFile('wrangler.pages.example.jsonc')
  const docs = readProjectFile('docs/cloudflare-rental-deployment.md')

  for (const config of [wranglerConfig, wranglerExample]) {
    assert.match(config, /RENTAL_NOTIFICATION_EMAIL/)
    assert.match(config, /space-ddf-rental-email/)
    assert.match(config, /"services"/)
  }

  assert.match(docs, /Rental Notification Email/)
  assert.match(docs, /rental@spaceddf\.xyz/)
  assert.match(docs, /Email Routing/)
  assert.match(docs, /Service Binding/)
  assert.match(docs, /받은편지함을 만들 필요가 없습니다/)
})

test('email Worker is private and bound to the verified destination', () => {
  const config = readProjectFile('wrangler.email-worker.jsonc')

  assert.match(config, /space-ddf-rental-email/)
  assert.match(config, /workers\/rental-email\/index\.mjs/)
  assert.match(config, /"workers_dev"\s*:\s*false/)
  assert.match(config, /rental@spaceddf\.xyz/)
  assert.match(config, /space\.ddf@gmail\.com/)
})

test('Pages Functions are scoped to API routes so SPA fallback works', () => {
  const routes = JSON.parse(readProjectFile('public/_routes.json'))

  assert.equal(routes.version, 1)
  assert.deepEqual(routes.include, ['/api/*', '/admin', '/shows/*', '/projects/*'])
  assert.deepEqual(routes.exclude, [])
})

test('Pages Functions and static assets expose the shared security header policy', () => {
  const middleware = readProjectFile('functions/_middleware.js')
  const headers = readProjectFile('public/_headers')
  assert.match(middleware, /applySecurityHeaders/)
  assert.match(headers, /Content-Security-Policy:/)
  assert.match(headers, /challenges\.cloudflare\.com/)
  assert.match(headers, /frame-ancestors 'none'/)
})

test('generated Pages CSP stays within the _headers line limit', () => {
  const distHeadersPath = path.join(root, 'dist/_headers')
  if (!fs.existsSync(distHeadersPath)) return
  const cspLine = readProjectFile('dist/_headers').split(/\r?\n/).find(line => line.includes('Content-Security-Policy'))
  assert.ok(cspLine)
  assert.ok(cspLine.length < 2000)
  assert.doesNotMatch(cspLine, /sha256-[^ ]+/)
})

test('managed detail routes fall back to the SPA shell when no prerendered asset exists', async () => {
  const { serveManagedDetailRoute } = await import('../src/server/detail-route.mjs')
  const requests = []
  const context = {
    request: new Request('https://spaceddf.xyz/shows/new-managed-show'),
    env: {
      ASSETS: {
        async fetch(request) {
          const url = new URL(request.url)
          requests.push(url.pathname)
          return url.pathname === '/'
            ? new Response('<div id="app"></div>', { status: 200 })
            : new Response('Not Found', { status: 404 })
        },
      },
    },
  }

  const response = await serveManagedDetailRoute(context)

  assert.equal(response.status, 200)
  assert.equal(await response.text(), '<div id="app"></div>')
  assert.deepEqual(requests, ['/shows/new-managed-show', '/'])
  assert.match(readProjectFile('functions/shows/[[path]].js'), /serveManagedDetailRoute/)
  assert.match(readProjectFile('functions/projects/[[path]].js'), /serveManagedDetailRoute/)
})

test('SEO prerender writes static shells for top-level SPA routes used by Pages', () => {
  const source = readProjectFile('scripts/prerender-seo.js')

  assert.match(source, /STATIC_SPA_ROUTES/)
  assert.match(source, /STATIC_SPA_ROUTES\s*=\s*\[[^\]]*'\/home'/)
  assert.match(source, /\/rental/)
  assert.match(source, /'\/archive-map'/)
  assert.match(source, /'\/archive-route'/)
  assert.match(source, /'\/admin'/)
  assert.doesNotMatch(source, /\/admin\/rentals|\/manage/)
})

test('Pages prerender gives the archive route its canonical SEO metadata without planner queries', () => {
  childProcess.execFileSync('npm', ['run', 'build:pages'], {
    cwd: root,
    stdio: 'pipe',
  })

  const html = readProjectFile('dist/archive-route/index.html')

  assert.match(html, /<title>진행 중 전시 길찾기 \| Space DDF<\/title>/)
  assert.match(html, /<meta name="description" content="현재 위치, 광주비엔날레전시관, ACC에서 진행 중인 지역 전시장까지 이동 경로를 선택합니다\." \/>/)
  assert.match(html, /<link rel="canonical" href="https:\/\/spaceddf\.xyz\/archive-route" \/>/)
  assert.doesNotMatch(html, /<link rel="canonical" href="[^"]*\?to=/)
})

test('Pages prerender gives rental dedicated search metadata and structured data', () => {
  childProcess.execFileSync('npm', ['run', 'build:pages'], { cwd: root, stdio: 'pipe' })
  const html = readProjectFile('dist/rental/index.html')

  assert.match(html, /<title>광주 전시공간 대관 \| 예술전시·워크숍 Space DDF<\/title>/)
  assert.match(html, /<link rel="canonical" href="https:\/\/spaceddf\.xyz\/rental" \/>/)
  assert.match(html, /"@type": "Service"/)
  assert.match(html, /"@type": "FAQPage"/)
})

function readProjectFile(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8')
}
