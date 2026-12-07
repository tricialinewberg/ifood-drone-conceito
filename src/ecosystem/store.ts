import { useSyncExternalStore } from 'react'
import { applyEvent, emptyWorkspace } from './domain'
import type { Action, Actor, Delivery, Workspace } from './domain'

const key = 'ifood-drone:ecosystem:v1'
function read(): Workspace {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null')
    return data?.schema === 1 && Array.isArray(data.orders) ? data : emptyWorkspace
  } catch {
    return emptyWorkspace
  }
}

let current = read()
const listeners = new Set<() => void>()
function publish(next: Workspace) {
  if (next === current) return
  current = next
  listeners.forEach(listener => listener())
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) publish(read())
})
export function useWorkspace() {
  return useSyncExternalStore(subscribe, () => current)
}

async function write(mutate: (latest: Workspace) => Workspace) {
  function commit() {
    const latest = read()
    const next = mutate(latest)
    if (next === latest) return false
    localStorage.setItem(key, JSON.stringify(next))
    publish(next)
    return true
  }
  try {
    return await (navigator.locks ? navigator.locks.request(key, commit) : commit())
  } catch {
    return false
  }
}

export function send(actor: Actor, action: Action, order?: Delivery) {
  const id = crypto.randomUUID()
  return write(workspace => applyEvent(workspace, {
    id, orderId: order?.id ?? `DR-${id}`, actor, action,
    version: (order?.version ?? 0) + 1, at: new Date().toISOString(),
  }))
}
export const shortId = (id: string) => id.slice(0, 11).toUpperCase()
export const setStation = (station: boolean) => write(workspace => ({ ...workspace, station }))
export const resetWorkspace = () => write(() => emptyWorkspace)
export const leaveOrder = (id: string) => write(workspace => workspace.consumerId === id
  ? { ...workspace, consumerId: undefined } : workspace)
