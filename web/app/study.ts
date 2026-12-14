export type Lesson = {
  id: string;
  level: string;
  title: string;
  pages: string[];
  quiz?: { prompt: string; answers: string[]; correct: number; why: string };
};
export const samples: Lesson[] = [
  {
    id: "fractions",
    level: "Class 6 · Mathematics",
    title: "Equivalent fractions",
    pages: [
      "Imagine sharing a chocolate bar with a friend. You take one of two equal pieces. Now cut each piece in half again. Your share is two of four pieces. The number of pieces changed, but your share stayed the same.",
      "Multiply the numerator and denominator by the same positive integer to make an equivalent fraction. Starting with 1/2 and multiplying both numbers by 3 gives 3/6. You can reverse this by dividing both numbers by a common factor.",
    ],
    quiz: {
      prompt: "Which fraction represents the same share as 1/2?",
      answers: ["2/6", "4/8", "3/8"],
      correct: 1,
      why: "Multiply both 1 and 2 by 4 to get 4/8.",
    },
  },
  {
    id: "bayes",
    level: "Postgraduate · Statistics",
    title: "Bayesian updating",
    pages: [
      "Suppose each trial has a binary outcome and the trials are conditionally independent given a shared success probability θ. A Beta(a, b) prior with positive parameters has density proportional to θ^(a−1) (1−θ)^(b−1).",
      "With s successes and f failures, the likelihood contributes θ^s (1−θ)^f. Multiplying by the prior and collecting powers gives a Beta(a+s, b+f) posterior. For a Beta(2, 2) prior and three successes in four trials the posterior is Beta(5, 3).",
    ],
    quiz: {
      prompt:
        "Start with Beta(2, 3). After 4 successes and 2 failures, what is the posterior?",
      answers: ["Beta(4, 7)", "Beta(4, 2)", "Beta(6, 5)"],
      correct: 2,
      why: "Add successes to the first parameter and failures to the second. This gives Beta(2+4, 3+2).",
    },
  },
];
export function tomorrow(date: Date) {
  const next = new Date(date);
  next.setDate(next.getDate() + 1);
  next.setHours(0, 0, 0, 0);
  return next.getTime();
}
export function matches(pages: string[], term: string) {
  const query = term.trim().toLowerCase();
  return query
    ? pages.flatMap((p, i) => (p.toLowerCase().includes(query) ? [i] : []))
    : [];
}
