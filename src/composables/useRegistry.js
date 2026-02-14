import { getAll, putAll } from './db.js'

const DEFAULT_ENTRIES = [
  { id: '1', name: 'Alice Johnson', url: '/people/alice-johnson' },
  { id: '2', name: 'Bob Martinez', url: '/people/bob-martinez' },
  { id: '3', name: 'Carol Chen', url: '/people/carol-chen' },
  { id: '4', name: 'David Kim', url: '/people/david-kim' },
  { id: '5', name: 'Elena Petrova', url: '/people/elena-petrova' },
  { id: '6', name: 'Frank Okafor', url: '/people/frank-okafor' },
  { id: '7', name: 'Grace Li', url: '/people/grace-li' },
  { id: '8', name: 'Henry Dupont', url: '/people/henry-dupont' },
  { id: '9', name: 'Iris Nakamura', url: '/people/iris-nakamura' },
  { id: '10', name: 'James O\'Brien', url: '/people/james-obrien' },
  { id: '11', name: 'Katarina Novak', url: '/people/katarina-novak' },
  { id: '12', name: 'Liam Patel', url: '/people/liam-patel' },
]

let registryCache = null

async function loadRegistry() {
  if (registryCache) return registryCache
  const entries = await getAll('registry')
  if (entries.length > 0) {
    registryCache = entries
    return entries
  }
  await putAll('registry', DEFAULT_ENTRIES)
  registryCache = DEFAULT_ENTRIES
  return DEFAULT_ENTRIES
}

/**
 * Simulates a registry service lookup.
 * In production, replace the body with an actual fetch() call.
 */
export async function queryRegistry(query) {
  // Simulate network latency
  await new Promise(r => setTimeout(r, 120))

  const entries = await loadRegistry()
  if (!query) return entries.slice(0, 8)

  const q = query.toLowerCase()
  return entries.filter(e => e.name.toLowerCase().includes(q)).slice(0, 8)
}
