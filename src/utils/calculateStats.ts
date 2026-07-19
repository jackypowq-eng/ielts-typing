export interface TypingStats {
  wpm: number          // words per minute
  accuracy: number     // percentage 0-100
  correctChars: number
  totalTyped: number
  elapsedTime: number  // seconds
}

/**
 * Calculate WPM: (total characters typed / 5) / (time in minutes)
 * Standard WPM calculation uses 5 characters = 1 word
 */
export function calculateWPM(correctChars: number, timeInSeconds: number): number {
  if (timeInSeconds === 0) return 0
  const minutes = timeInSeconds / 60
  return Math.round((correctChars / 5) / minutes)
}

/**
 * Calculate accuracy as a percentage
 */
export function calculateAccuracy(correctChars: number, totalTyped: number): number {
  if (totalTyped === 0) return 100
  return Math.round((correctChars / totalTyped) * 100)
}

/**
 * Compare user input against target text and return stats
 */
export function calculateTypingStats(
  targetText: string,
  userInput: string,
  timeInSeconds: number
): TypingStats {
  let correctChars = 0
  for (let i = 0; i < userInput.length; i++) {
    if (userInput[i] === targetText[i]) {
      correctChars++
    }
  }

  const wpm = calculateWPM(correctChars, timeInSeconds)
  const accuracy = calculateAccuracy(correctChars, userInput.length)

  return {
    wpm,
    accuracy,
    correctChars,
    totalTyped: userInput.length,
    elapsedTime: timeInSeconds,
  }
}
