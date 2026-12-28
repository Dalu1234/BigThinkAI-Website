import { useEffect, useState } from 'react'
import { toDay } from './dates'

/* The site is static, so "today" at build time goes stale. Pages render
   with the build day, then correct themselves in the visitor's browser. */
export function useToday(builtOn: string) {
  const [today, setToday] = useState(builtOn)
  useEffect(() => setToday(toDay(new Date())), [])
  return today
}
