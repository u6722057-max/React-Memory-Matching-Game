import { useMemo, useState } from 'react'
import { createDeck, STARTING_LIVES, TOTAL_PAIRS } from './game.js'

function Card({ card, isRevealed, onSelect, disabled }) {
  const state = card.matched ? 'matched' : isRevealed ? 'revealed' : 'hidden'

  return (
    <button
      className={`card card--${state}`}
      type="button"
      aria-label={isRevealed || card.matched ? `Card ${card.number}` : 'Hidden card'}
      aria-pressed={isRevealed || card.matched}
      disabled={disabled || card.matched || isRevealed}
      onClick={(event) => {
        event.stopPropagation()
        onSelect(card)
      }}
    >
      <span className="card__inner">
        <span className="card__face card__back" aria-hidden="true">
          <span />
        </span>
        <span className="card__face card__front">{card.number}</span>
      </span>
    </button>
  )
}

function App() {
  const [deck, setDeck] = useState(() => createDeck())
  const [selected, setSelected] = useState([])
  const [pendingMismatch, setPendingMismatch] = useState(false)
  const [matches, setMatches] = useState(0)
  const [lives, setLives] = useState(STARTING_LIVES)

  const gameStatus = useMemo(() => {
    if (matches === TOTAL_PAIRS) return 'won'
    if (lives === 0) return 'lost'
    return 'playing'
  }, [lives, matches])

  const isFinished = gameStatus !== 'playing'

  function resetGame() {
    setDeck(createDeck())
    setSelected([])
    setPendingMismatch(false)
    setMatches(0)
    setLives(STARTING_LIVES)
  }

  function clearMismatch() {
    if (!pendingMismatch) return
    setSelected([])
    setPendingMismatch(false)
  }

  function selectCard(card) {
    if (isFinished) return

    const nextSelection = pendingMismatch ? [card.id] : [...selected, card.id]
    if (pendingMismatch) setPendingMismatch(false)
    setSelected(nextSelection)

    if (nextSelection.length !== 2) return

    const [firstId, secondId] = nextSelection
    const firstCard = deck.find((item) => item.id === firstId)
    const secondCard = deck.find((item) => item.id === secondId)

    if (firstCard.number === secondCard.number) {
      setDeck((currentDeck) =>
        currentDeck.map((item) =>
          item.id === firstId || item.id === secondId ? { ...item, matched: true } : item,
        ),
      )
      setMatches((current) => current + 1)
      setSelected([])
    } else {
      setLives((current) => Math.max(0, current - 1))
      setPendingMismatch(true)
    }
  }

  return (
    <main className="app-shell">
      <section className="game" aria-labelledby="game-title">
        <header className="game__header">
          <h1 id="game-title">Memory Matching</h1>
        </header>
        <p className="announcer" role="status" aria-live="polite">
          {pendingMismatch ? 'Not a match' : ''}
        </p>

        <div className="board" onClick={clearMismatch}>
          {deck.map((card) => (
            <Card
              key={card.id}
              card={card}
              isRevealed={selected.includes(card.id) || isFinished}
              disabled={isFinished}
              onSelect={selectCard}
            />
          ))}
        </div>

        <footer className="scoreboard" aria-label="Game score">
          <p className="stat">Match: <strong>{matches}</strong></p>
          <p className="stat">Live: <strong>{lives}</strong></p>
          <p className="message" role="status" aria-live="polite">
            {gameStatus === 'won' ? 'You WIN' : gameStatus === 'lost' ? 'You LOST' : ''}
          </p>
          {isFinished && (
            <button className="restart" type="button" onClick={resetGame}>Play again</button>
          )}
        </footer>
      </section>
    </main>
  )
}

export default App
