import { LINKS } from './club'

/* The questions at the bottom of the home page. They are what students type into a search
   bar, so keep each one worded the way someone would ask it. */

export type Question = { q: string; a: string; link?: { label: string; href: string } }

export const QUESTIONS: Question[] = [
  {
    q: 'Is there an AI club at UMD?',
    a: 'Yes. BigThink AI is a student-run artificial intelligence club at the University of Maryland, College Park. It covers AI broadly, with weekly workshops, hackathons and project teams.',
  },
  {
    q: 'How do I join BigThink AI?',
    a: 'Join the Discord, where events are announced. You can also request to join on TerpLink, where the club is listed as BigTh!nk AI.',
    link: { label: 'Join the Discord', href: LINKS.discord },
  },
  {
    q: 'Do I need to know how to code or study computer science?',
    a: 'No. Any UMD student can join, whatever their major or experience, and there are no membership fees.',
  },
  {
    q: 'What does BigThink AI build?',
    a: 'Five project teams are running this year. They track invasive lanternflies, test whether AI models understand physics, build audio agents that know when to stay quiet, make an assistant that talks you through a build, and answer UMD course questions in one conversation.',
  },
  {
    q: 'What events does BigThink AI run?',
    a: 'Workshops, hackathons and demo days. In 2026 the club hosted the BigThink x World Labs hackathon on March 28 and EDGE Demo Day on December 9.',
  },
  {
    q: 'Is BigThink AI the same as BigTh!nk AI or Big Think?',
    a: 'BigTh!nk AI is the older spelling of the same UMD club. BigThink AI isn’t connected to Big Think, the media company.',
  },
]
