import Image from 'next/image'
import type { Person } from '../src/content/teams'

const isPlaceholder = (name: string) => name.startsWith('[')

function initials(name: string) {
  const words = name.trim().split(/\s+/)
  return [words[0], words.length > 1 ? words[words.length - 1] : '']
    .map((w) => w.charAt(0).toUpperCase())
    .join('')
}

/** Photo in a circle. Falls back to initials. The name is printed or labelled by the caller. */
export default function Avatar({ person, size }: { person: Person; size: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`avatar avatar--${size}`} aria-hidden="true">
      {person.photo ? (
        <Image src={person.photo} alt="" fill sizes="200px" />
      ) : isPlaceholder(person.name) ? (
        size !== 'sm' && 'Photo'
      ) : (
        initials(person.name)
      )}
    </span>
  )
}
