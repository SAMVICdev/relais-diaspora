import { auth } from './auth'
import { demo } from './demo'
import { errors } from './errors'
import { provider } from './provider'
import { workspace } from './workspace'

export const STRINGS = {
  fr: {
    ...auth.fr,
    ...demo.fr,
    ...provider.fr,
    ...workspace.fr,
    ...errors.fr,
  },
  en: {
    ...auth.en,
    ...demo.en,
    ...provider.en,
    ...workspace.en,
    ...errors.en,
  },
}
