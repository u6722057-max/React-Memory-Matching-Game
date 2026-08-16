export const TOTAL_PAIRS = 10
export const STARTING_LIVES = 10

export function createDeck(random = Math.random) {
  const cards = Array.from({ length: TOTAL_PAIRS }, (_, index) => index + 1)
    .flatMap((number) => [
      { id: `${number}-a`, number, matched: false },
      { id: `${number}-b`, number, matched: false },
    ])

  for (let index = cards.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]]
  }

  return cards
}
