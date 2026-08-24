#!/usr/bin/env node

const baseUrl = process.argv[2] || 'https://spaceddf.xyz'
const routes = ['/', '/admin', '/api/rentals/availability']
const required = ['content-security-policy', 'x-content-type-options', 'x-frame-options', 'referrer-policy', 'permissions-policy']

for (const route of routes) {
  const response = await fetch(new URL(route, baseUrl))
  for (const name of required) {
    if (!response.headers.get(name)) throw new Error(`${route} is missing ${name}`)
  }
  if (response.headers.get('x-frame-options') !== 'DENY') throw new Error(`${route} has unexpected frame policy`)
  console.log(`OK ${route} ${response.status}`)
}
