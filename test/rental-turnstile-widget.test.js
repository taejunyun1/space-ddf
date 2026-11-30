const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const test = require('node:test')
const vue = require('vue')
const { parse, compileScript } = require('@vue/compiler-sfc')

function mountWidget({ siteKey = '', configError = false, providerReady = true } = {}) {
  const source = fs.readFileSync('src/components/RentalTurnstile.vue', 'utf8')
  const { descriptor } = parse(source)
  const compiled = compileScript(descriptor, { id: 'test-rental-turnstile' }).content
    .replace(/import\s*\{([^}]+)\}\s*from\s*['"]vue['"]/g, 'const {$1} = vue')
    .replace(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*services\/rentals['"]/g, 'const {$1} = services')
    .replace('export default', 'module.exports =')
  const events = []
  const calls = { render: 0, reset: [], remove: [], config: 0 }
  let options
  const scripts = []
  const provider = {
    render: (element, opts) => { calls.render++; options = opts; return 'widget-1' },
    reset: id => calls.reset.push(id),
    remove: id => calls.remove.push(id),
  }
  const context = {
    module: { exports: {} }, vue, setTimeout, clearTimeout,
    document: {
      querySelector: () => scripts.find(script => !script.removed),
      createElement: () => {
        const listeners = new Map()
        return { dataset: {}, addEventListener: (name, fn) => listeners.set(name, fn),
          removeEventListener: name => listeners.delete(name),
          remove() { this.removed = true }, fire: name => listeners.get(name)?.() }
      },
      head: { appendChild: script => scripts.push(script) },
    },
    services: { fetchRentalVerificationConfig: async () => {
      calls.config++
      if (configError) throw new Error('unavailable')
      return { turnstileSiteKey: 'runtime-public-key' }
    } },
    turnstile: providerReady ? provider : undefined,
  }
  vm.runInNewContext(compiled, context)
  const component = context.module.exports
  component.render = () => vue.h('div', { ref: 'container' })
  const renderer = vue.createRenderer({
    createElement: () => ({}), insert() {}, remove() {}, setElementText() {},
    patchProp() {}, parentNode() {}, nextSibling() {},
  })
  const app = renderer.createApp(component, {
    siteKey,
    onVerified: token => events.push(['verified', token]),
    onExpired: () => events.push(['expired']),
    onError: error => events.push(['error', error.message]),
  })
  const instance = app.mount({})
  return { calls, events, instance, app, scripts, options: () => options,
    loadProvider: () => { context.turnstile = provider; scripts.at(-1).fire('load') } }
}

async function flush() {
  await new Promise(resolve => setImmediate(resolve))
  await vue.nextTick()
}

test('missing build key resolves the runtime key before rendering verification', async () => {
  const widget = mountWidget()
  await flush()
  assert.equal(widget.calls.config, 1)
  assert.equal(widget.calls.render, 1)
  assert.equal(widget.options().sitekey, 'runtime-public-key')
  assert.equal(widget.options().action, 'rental_request')
  widget.app.unmount()
})

test('retry resets the verified widget and invalidates its single-use token', async () => {
  const widget = mountWidget({ siteKey: 'build-public-key' })
  await flush()
  widget.options().callback('verified-token')
  assert.deepEqual(widget.events.at(-1), ['verified', 'verified-token'])
  await widget.instance.reset()
  assert.deepEqual(widget.events.at(-1), ['expired'])
  assert.deepEqual(widget.calls.reset, ['widget-1'])
  assert.equal(widget.calls.config, 0)
  widget.app.unmount()
})

test('failed runtime configuration can be retried without remounting the form', async () => {
  const widget = mountWidget({ configError: true })
  await flush()
  assert.equal(widget.calls.render, 0)
  assert.equal(widget.events.at(-1)[0], 'error')
  await widget.instance.reset()
  assert.equal(widget.calls.config, 2)
  widget.app.unmount()
})

test('expiration, timeout, and provider errors invalidate the token', async () => {
  const widget = mountWidget({ siteKey: 'build-public-key' })
  await flush()
  widget.options()['expired-callback']()
  assert.deepEqual(widget.events.at(-1), ['expired'])
  widget.options()['timeout-callback']()
  assert.deepEqual(widget.events.at(-1), ['expired'])
  widget.options()['error-callback']()
  assert.equal(widget.events.at(-1)[0], 'error')
  widget.app.unmount()
  assert.deepEqual(widget.calls.remove, ['widget-1'])
})

test('leaving the page during configuration loading never renders an orphan widget', async () => {
  const widget = mountWidget()
  widget.app.unmount()
  await flush()
  assert.equal(widget.calls.render, 0)
})

test('network script failure can recover on retry instead of reusing a rejected promise', async () => {
  const widget = mountWidget({ siteKey: 'public-key', providerReady: false })
  await flush()
  assert.equal(widget.scripts.length, 1)
  widget.scripts[0].fire('error')
  await flush()
  assert.equal(widget.events.at(-1)[0], 'error')
  const retry = widget.instance.reset()
  await flush()
  assert.equal(widget.scripts.length, 2)
  assert.equal(widget.scripts[0].removed, true)
  widget.loadProvider()
  await retry
  assert.equal(widget.calls.render, 1)
  widget.app.unmount()
})

test('leaving while the provider script loads never renders after unmount', async () => {
  const widget = mountWidget({ siteKey: 'public-key', providerReady: false })
  await flush()
  widget.app.unmount()
  widget.loadProvider()
  await flush()
  assert.equal(widget.calls.render, 0)
})
