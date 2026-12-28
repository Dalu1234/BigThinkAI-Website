import type { ProjectTheme } from '../../content/projects'
import type { Resident } from '../types'
import advisor from './advisor'
import heartbeat from './heartbeat'
import jarvis from './jarvis'
import { onPage, onPoster } from './lantern'
import worldmodel from './worldmodel'

export function makeResident(place: ProjectTheme | 'catalogue'): Resident {
  switch (place) {
    case 'catalogue':
      return onPoster()
    case 'lantern':
      return onPage()
    case 'heartbeat':
      return heartbeat()
    case 'worldmodel':
      return worldmodel()
    case 'jarvis':
      return jarvis()
    case 'advisor':
      return advisor()
  }
}
