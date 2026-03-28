/**
 * useInterval.js — Safe setInterval wrapper
 *
 * Problem: Using setInterval directly inside useEffect with a function dependency
 * causes the interval to be cleared and restarted every render (performance bug).
 *
 * Solution: Store the callback in a ref. The interval function always calls
 * savedCallback.current, which is always up-to-date — no restarts needed.
 *
 * This pattern is from Dan Abramov's classic "Making setInterval Declarative" post.
 *
 * VIVA: "Why useRef instead of useState for the callback?"
 * A: useRef changes don't trigger re-renders. We just want to hold a mutable
 *    reference to the latest function without causing side effects.
 *
 * Usage:
 *   useInterval(() => doWork(), 3000)       // runs every 3s
 *   useInterval(() => doWork(), null)        // paused — interval won't run
 */
import { useEffect, useRef } from 'react'

function useInterval(callback, delay) {
  // Always holds the most recent version of callback
  const savedCallback = useRef(callback)

  // Sync the ref whenever callback identity changes
  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  // Manage the actual interval — only resets when `delay` changes
  useEffect(() => {
    if (delay === null || delay === undefined) return  // paused

    const id = setInterval(() => savedCallback.current(), delay)

    return () => clearInterval(id)   // cleanup on unmount or delay change
  }, [delay])
}

export default useInterval
