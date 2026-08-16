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
          <span>?</span>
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
          <div>
            <p className="eyebrow">Memory challenge</p>
            <h1 id="game-title">Number Pairs</h1>
            <p className="intro">Find every matching pair before you run out of hearts.</p>
          </div>
          <button className="restart restart--top" type="button" onClick={resetGame}>
            <span aria-hidden="true">↻</span> New game
          </button>
        </header>

        <div className="scoreboard" aria-label="Game score">
          <div className="stat">
            <span className="stat__icon stat__icon--match" aria-hidden="true">◆</span>
            <span><strong>{matches}</strong><small>Matches</small></span>
          </div>
          <div className="progress" aria-label={`${matches} of ${TOTAL_PAIRS} pairs matched`}>
            <div className="progress__track">
              <span style={{ width: `${(matches / TOTAL_PAIRS) * 100}%` }} />
            </div>
            <small>{matches} / {TOTAL_PAIRS} pairs</small>
          </div>
          <div className="stat stat--lives">
            <span><strong>{lives}</strong><small>Lives</small></span>
            <span className="stat__icon stat__icon--life" aria-hidden="true">♥</span>
          </div>
        </div>

        <p className="instruction" role="status" aria-live="polite">
          {pendingMismatch
            ? 'Not a match — choose another card to keep going.'
            : selected.length === 1
              ? 'One card revealed. Now find its match.'
              : 'Pick two cards with the same number.'}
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

        {isFinished && (
          <div className={`result result--${gameStatus}`} role="dialog" aria-modal="true">
            <div className="result__icon" aria-hidden="true">{gameStatus === 'won' ? '★' : '↺'}</div>
            <p className="eyebrow">{gameStatus === 'won' ? 'Board cleared' : 'No lives left'}</p>
            <h2>{gameStatus === 'won' ? 'You won!' : 'Good try!'}</h2>
            <p>
              {gameStatus === 'won'
                ? `You found all ${TOTAL_PAIRS} pairs with ${lives} ${lives === 1 ? 'life' : 'lives'} remaining.`
                : `You found ${matches} of ${TOTAL_PAIRS} pairs. Ready for another go?`}
            </p>
            <button className="restart" type="button" onClick={resetGame}>Play again</button>
          </div>
        )}
      </section>
      <footer>Built with React · Match all 10 pairs</footer>
    </main>
  )
}

export default App
