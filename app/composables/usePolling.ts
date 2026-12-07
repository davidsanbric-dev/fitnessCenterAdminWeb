interface PollingOptions {
  /** Tick interval in milliseconds. */
  intervalMs: number
  /** Run `fn` once immediately on `start()` (the immediate run ignores `pauseWhen`). */
  immediate?: boolean
  /**
   * Extra pause predicate evaluated before each interval tick. The hidden-tab
   * check (`document.hidden`) is always applied on top of this, so callers only
   * declare their own conditions (e.g. "a dialog is open").
   */
  pauseWhen?: () => boolean
}

/**
 * A small interval-poller primitive shared by the live notification feed and
 * the CRUD list auto-refresh. Centralizes the concerns both hand-rolled:
 * start/stop lifecycle, skipping ticks while the tab is hidden, and an optional
 * caller-supplied pause condition. Timer ownership is per-instance — callers
 * that need a single shared loop hold one instance themselves.
 */
export const usePolling = (
  fn: () => void | Promise<void>,
  options: PollingOptions,
) => {
  let timer: ReturnType<typeof setInterval> | null = null

  const shouldPause = (): boolean => {
    if (typeof document !== 'undefined' && document.hidden) {
      return true
    }
    return options.pauseWhen?.() ?? false
  }

  const tick = () => {
    if (shouldPause()) {
      return
    }
    void fn()
  }

  const start = () => {
    if (timer) {
      return
    }
    if (options.immediate) {
      void fn()
    }
    timer = setInterval(tick, options.intervalMs)
  }

  const stop = () => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  const isActive = () => timer !== null

  return { start, stop, isActive }
}
