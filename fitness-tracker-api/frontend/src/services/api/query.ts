import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'

export type QueryStatus = 'idle' | 'loading' | 'success' | 'error'

export interface QueryState<T> {
  data: T | undefined
  error: unknown
  status: QueryStatus
  isFetching: boolean
  updatedAt: number
}

interface InternalEntry {
  data: unknown
  error: unknown
  status: QueryStatus
  isFetching: boolean
  updatedAt: number
}

const EMPTY: InternalEntry = {
  data: undefined,
  error: undefined,
  status: 'idle',
  isFetching: false,
  updatedAt: 0,
}

const entries = new Map<string, InternalEntry>()
const listeners = new Map<string, Set<() => void>>()
const inflight = new Map<string, Promise<unknown>>()

function getEntry(key: string): InternalEntry {
  return entries.get(key) ?? EMPTY
}

function setEntry(key: string, next: InternalEntry): void {
  entries.set(key, next)
  listeners.get(key)?.forEach((listener) => listener())
}

function subscribe(key: string, listener: () => void): () => void {
  let group = listeners.get(key)
  if (!group) {
    group = new Set()
    listeners.set(key, group)
  }
  group.add(listener)
  return () => {
    group.delete(listener)
    if (group.size === 0) listeners.delete(key)
  }
}

async function execute<T>(
  key: string,
  fetcher: () => Promise<T>,
  force: boolean,
  staleTime: number,
): Promise<T | undefined> {
  const entry = getEntry(key)
  const fresh =
    entry.status === 'success' && Date.now() - entry.updatedAt < staleTime

  if (fresh && !force) return entry.data as T | undefined

  const pending = inflight.get(key)
  if (pending) return pending as Promise<T | undefined>

  setEntry(key, {
    ...entry,
    status: entry.data === undefined ? 'loading' : entry.status,
    isFetching: true,
    error: undefined,
  })

  const task = fetcher()
    .then((data) => {
      inflight.delete(key)
      setEntry(key, {
        data,
        error: undefined,
        status: 'success',
        isFetching: false,
        updatedAt: Date.now(),
      })
      return data
    })
    .catch((error: unknown) => {
      inflight.delete(key)
      const current = getEntry(key)
      setEntry(key, {
        ...current,
        error,
        status: current.data === undefined ? 'error' : 'success',
        isFetching: false,
      })
      throw error
    })

  inflight.set(key, task)
  return task
}

interface UseQueryOptions {
  staleTime?: number
  enabled?: boolean
}

export function useQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: UseQueryOptions = {},
) {
  const { staleTime = 15_000, enabled = true } = options
  const fetcherRef = useRef(fetcher)

  useEffect(() => {
    fetcherRef.current = fetcher
  })

  const subscribeToKey = useCallback(
    (listener: () => void) => subscribe(key, listener),
    [key],
  )
  const getSnapshot = useCallback(() => getEntry(key), [key])
  const entry = useSyncExternalStore(subscribeToKey, getSnapshot)

  useEffect(() => {
    if (!enabled) return
    void execute(key, () => fetcherRef.current(), false, staleTime).catch(
      () => {

      },
    )
  }, [key, enabled, staleTime])

  const refetch = useCallback(async () => {
    try {
      return await execute(key, () => fetcherRef.current(), true, staleTime)
    } catch {
      return undefined
    }
  }, [key, staleTime])

  const state = entry as QueryState<T>

  return {
    data: state.data,
    error: state.error,
    status: state.status,
    isFetching: state.isFetching,
    isLoading:
      enabled &&
      state.data === undefined &&
      (state.status === 'idle' || state.status === 'loading'),
    refetch,
  }
}

export function invalidateQuery(key: string): void {
  const entry = entries.get(key)
  if (!entry) return
  setEntry(key, { ...entry, updatedAt: 0 })
}
