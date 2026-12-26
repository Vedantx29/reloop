// Saves requests. Uses Supabase if both keys are set, otherwise this browser only.
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_KEY
const db = url && key ? createClient(url, key) : null
export const isShared = Boolean(db)

const TABLE = 'handover_requests'
const LOCAL = 'reloop-requests'
let memory = []

function read() {
  try { return JSON.parse(localStorage.getItem(LOCAL)) || [] } catch { return memory }
}
function write(rows) {
  memory = rows
  try { localStorage.setItem(LOCAL, JSON.stringify(rows)) } catch { /* storage blocked */ }
}

export async function listRequests() {
  if (!db) return read()
  const { data, error } = await db.from(TABLE).select('*').order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

export async function createRequest(row) {
  if (!db) return write([{ ...row, created_at: new Date().toISOString() }, ...read()])
  const { error } = await db.from(TABLE).insert(row)
  if (error) throw new Error(error.message)
}

export async function setStatus(id, status) {
  if (!db) return write(read().map((r) => (r.id === id ? { ...r, status } : r)))
  const { error } = await db.from(TABLE).update({ status }).eq('id', id)
  if (error) throw new Error(error.message)
}

export function resetLocal() { write([]) }
