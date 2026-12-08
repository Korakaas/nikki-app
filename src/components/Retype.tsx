import { useState } from 'react'

/** Après une mauvaise réponse : on retape la bonne pour la retenir. « Passer » reste toujours possible. */
export default function Retype({ check, onDone }: { check: (raw: string) => boolean; onDone: () => void }) {
  const [typed, setTyped] = useState('')
  const [tried, setTried] = useState(false)
  return (
    <form
      className="seance-retype"
      onSubmit={(e) => {
        e.preventDefault()
        if (check(typed)) onDone()
        else setTried(true)
      }}
    >
      <label className="fr" htmlFor="seance-retype">
        Retape la bonne réponse pour la retenir
      </label>
      <input
        id="seance-retype"
        className="conj-input"
        lang="ja"
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
      />
      {tried && <p className="fr fix-why">Pas tout à fait : regarde la réponse juste au-dessus.</p>}
      <div className="actions">
        <button type="submit" className="sketch primary" disabled={typed.trim() === ''}>
          Vérifier
        </button>
        <button type="button" className="link" onClick={onDone}>
          Passer
        </button>
      </div>
    </form>
  )
}
