import { shuffleArray } from "./utils";

export type Question = {
  category: string;
  correct_answer: string;
  difficulty: string;
  incorrect_answers: string[];
  question: string;
  type: string;
};

export type QuestionState = Question & { answers: string[] };

export enum Difficulty {
  EASY = "easy",
  MEDIUM = "medium",
  HARD = "hard",
}

type TriviaApiResponse = {
  response_code: number;
  results: Question[];
};

const RESPONSE_CODE_MESSAGES: Record<number, string> = {
  1: "No questions are available for this quiz. Please try again.",
  2: "The quiz request contains invalid parameters.",
  3: "The quiz session could not be found. Please try again.",
  4: "The quiz session has run out of questions. Please try again.",
};

/**
 * Fetches quiz questions from the Open Trivia Database API.
 *
 * @param amount - The number of questions to fetch.
 * @param difficulty - The difficulty level of the questions.
 * @returns A promise that resolves to an array of QuestionState objects.
 * @throws An error when the request fails or the API cannot provide enough questions.
 */
export const fetchQuizQuestions = async (
  amount: number,
  difficulty: Difficulty
): Promise<QuestionState[]> => {
  const endpoint = `https://opentdb.com/api.php?amount=${amount}&difficulty=${difficulty}&type=multiple`;
  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error(`Unable to load quiz questions (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as TriviaApiResponse;

  if (data.response_code !== 0) {
    throw new Error(
      RESPONSE_CODE_MESSAGES[data.response_code] ??
        "The quiz service returned an unexpected response. Please try again."
    );
  }

  if (!Array.isArray(data.results) || data.results.length !== amount) {
    throw new Error(
      "The quiz service did not return enough questions. Please try again."
    );
  }

  return data.results.map((question) => ({
    ...question,
    answers: shuffleArray([
      ...question.incorrect_answers,
      question.correct_answer,
    ]),
  }));
};
