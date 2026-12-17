export interface ReviewSummary {
  average: number
  count: number
  distribution: Record<1 | 2 | 3 | 4 | 5, number>
}

/** Média com uma casa decimal e distribuição por nota; sem avaliações a média é 0. */
export function summarizeReviews(ratings: number[]): ReviewSummary {
  return summarizeRatingCounts(ratings.map((rating) => ({ rating, _count: { _all: 1 } })))
}

/**
 * Mesmo resumo a partir de `review.groupBy({ by: ['rating'], _count: { _all: true } })`:
 * o banco devolve no máximo 5 linhas em vez de uma por avaliação.
 */
export function summarizeRatingCounts(groups: Array<{ rating: number; _count: { _all: number } }>): ReviewSummary {
  const distribution: ReviewSummary['distribution'] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  for (const { rating, _count } of groups) {
    if (rating >= 1 && rating <= 5) distribution[rating as 1 | 2 | 3 | 4 | 5] += _count._all
  }
  const count = Object.values(distribution).reduce((total, value) => total + value, 0)
  const sum = ([1, 2, 3, 4, 5] as const).reduce((total, star) => total + star * distribution[star], 0)
  return { average: count ? Math.round((sum / count) * 10) / 10 : 0, count, distribution }
}
