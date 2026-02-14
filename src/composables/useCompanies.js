import { getAll, putAll } from './db.js'

const DEFAULT_ENTRIES = [
  { id: '1', name: 'Acme Corp', url: '/companies/acme-corp' },
  { id: '2', name: 'Globex Industries', url: '/companies/globex-industries' },
  { id: '3', name: 'Initech', url: '/companies/initech' },
  { id: '4', name: 'Umbrella Corporation', url: '/companies/umbrella-corporation' },
  { id: '5', name: 'Stark Industries', url: '/companies/stark-industries' },
  { id: '6', name: 'Wayne Enterprises', url: '/companies/wayne-enterprises' },
  { id: '7', name: 'Cyberdyne Systems', url: '/companies/cyberdyne-systems' },
  { id: '8', name: 'Soylent Corp', url: '/companies/soylent-corp' },
  { id: '9', name: 'Wonka Industries', url: '/companies/wonka-industries' },
  { id: '10', name: 'Oscorp', url: '/companies/oscorp' },
  { id: '11', name: 'Aperture Science', url: '/companies/aperture-science' },
  { id: '12', name: 'Tyrell Corporation', url: '/companies/tyrell-corporation' },
]

let companiesCache = null

async function loadCompanies() {
  if (companiesCache) return companiesCache
  const entries = await getAll('companies')
  if (entries.length > 0) {
    companiesCache = entries
    return entries
  }
  await putAll('companies', DEFAULT_ENTRIES)
  companiesCache = DEFAULT_ENTRIES
  return DEFAULT_ENTRIES
}

export async function queryCompanies(query) {
  await new Promise(r => setTimeout(r, 120))

  const entries = await loadCompanies()
  if (!query) return entries.slice(0, 8)

  const q = query.toLowerCase()
  return entries.filter(e => e.name.toLowerCase().includes(q)).slice(0, 8)
}
