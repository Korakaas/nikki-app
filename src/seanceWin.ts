/* Ce qu'une bonne réponse affiche à l'écran de fin (S7.8), et si elle avait été ratée avant. */

import { conjugateAdj } from './conj/adjectives'
import { conjugate } from './conj/engine'
import { cardKey, GROUP_FORM, type ConjState } from './conj/srs'
import { plainText } from './furigana'
import type { QuizHistory } from './quiz'
import type { Win } from './seance'
import type { SeanceQuestion } from './seanceBuild'
import { ymKey, ymSentence } from './yarimorai'

/** À appeler avec l'historique d'AVANT la réponse. */
export function winOf(q: SeanceQuestion, history: QuizHistory, conj: ConjState | null): Win | null {
  const missed = (key: string) => (history[key]?.wrong ?? 0) > (history[key]?.right ?? 0)
  const win = (ja: string, again: boolean): Win => ({ ja, stage: q.kind, again })
  switch (q.kind) {
    case 'conjugation': {
      if (q.item.form === GROUP_FORM) return null
      const done = conjugate(q.item.verb, q.item.form)
      if (!done) return null
      const card = conj?.cards[cardKey(q.item.verb, q.item.form)]
      // Boîte 0 : la dernière réponse sur cette carte était fausse.
      return win(done.ja, !!card && card.wrong > 0 && card.box === 0)
    }
    case 'adjective':
      return win(conjugateAdj(q.item.adj, q.item.form).ja, missed(q.item.key))
    case 'yarimorai':
      return win(plainText(ymSentence(q.item)), missed(ymKey(q.item)))
    case 'errors':
      return win(q.fault.correctPlain, missed(q.fault.key))
    case 'point':
      return win(plainText(q.question.full), missed(q.question.key))
    default: {
      const { item } = q.question
      const context = plainText(item.context ?? '')
      // La phrase complétée quand il y a un trou ; sinon la bonne réponse seule.
      const blank = /＿+|（[\s　]*）|_{2,}/
      const ja = blank.test(context) ? context.replace(blank, item.correctPlain).replace(/（[^）]*）$/, '') : item.correctPlain
      return win(ja, missed(item.key))
    }
  }
}
