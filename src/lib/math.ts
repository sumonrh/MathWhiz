export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division';

function getRandomInt(min: number, max: number): number {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const difficultyRanges: { [key: number]: { min: number; max: number } } = {
  1: { min: 1, max: 10 },
  2: { min: 2, max: 20 },
  3: { min: 10, max: 50 },
  4: { min: 10, max: 100 },
  5: { min: 20, max: 150 },
};

export function generateProblem(operation: Operation, difficulty: number): { question: string; answer: number } {
  const range = difficultyRanges[difficulty] || difficultyRanges[2];
  let num1 = getRandomInt(range.min, range.max);
  let num2 = getRandomInt(range.min, range.max);

  switch (operation) {
    case 'addition':
      return {
        question: `${num1} + ${num2}`,
        answer: num1 + num2,
      };
    case 'subtraction':
      // Ensure the result is not negative
      if (num1 < num2) {
        [num1, num2] = [num2, num1];
      }
      return {
        question: `${num1} - ${num2}`,
        answer: num1 - num2,
      };
    case 'multiplication':
      // Lower numbers for multiplication to keep it reasonable
      const multiRange = { min: 2, max: 12 };
      num1 = getRandomInt(multiRange.min, multiRange.max - (5-difficulty));
      num2 = getRandomInt(multiRange.min, multiRange.max - (5-difficulty));
      return {
        question: `${num1} × ${num2}`,
        answer: num1 * num2,
      };
    case 'division':
        // Create a division problem with a whole number answer
        const divisorRange = { min: 2, max: 10 + (difficulty-1)*2 };
        const quotientRange = { min: 2, max: 5 + (difficulty-1)*2 };
        const divisor = getRandomInt(divisorRange.min, divisorRange.max);
        const quotient = getRandomInt(quotientRange.min, quotientRange.max);
        const dividend = divisor * quotient;
      return {
        question: `${dividend} ÷ ${divisor}`,
        answer: quotient,
      };
    default:
        // Fallback to addition
        return {
            question: `${num1} + ${num2}`,
            answer: num1 + num2,
        };
  }
}
