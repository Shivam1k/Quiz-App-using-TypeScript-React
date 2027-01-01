import React, { useState } from "react";
import QuestionCard from "./component/QuestionCard";
import { Difficulty, fetchQuizQuestions } from "./API";
import type { QuestionState } from "./API";
import { GlobalStyle, Wrapper } from "./App.styles";

export type AnswerObject = {
  question: string;
  answer: string;
  correct: boolean;
  correctAnswer: string;
};

const TOTAL_QUESTIONS = 5;

const App = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState<QuestionState[]>([]);
  const [number, setNumber] = useState(0);
  const [userAnswers, setUserAnswers] = useState<AnswerObject[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(true);

  const startTrivia = async () => {
    setLoading(true);
    setError("");
    setGameOver(true);
    setQuestions([]);
    setScore(0);
    setUserAnswers([]);
    setNumber(0);

    try {
      const newQuestions = await fetchQuizQuestions(
        TOTAL_QUESTIONS,
        Difficulty.EASY
      );

      setQuestions(newQuestions);
      setGameOver(false);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load quiz questions. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const checkAnswer = (e: React.MouseEvent<HTMLButtonElement>) => {
    const currentQuestion = questions[number];

    if (gameOver || !currentQuestion || userAnswers[number]) {
      return;
    }

    const answer = e.currentTarget.value;
    const correct = currentQuestion.correct_answer === answer;

    if (correct) {
      setScore((prev) => prev + 1);
    }

    const answerObject = {
      question: currentQuestion.question,
      answer,
      correct,
      correctAnswer: currentQuestion.correct_answer,
    };

    setUserAnswers((prev) => [...prev, answerObject]);
  };

  const nextQuestion = () => {
    const nextQuestionNumber = number + 1;

    if (nextQuestionNumber === TOTAL_QUESTIONS) {
      setGameOver(true);
    } else {
      setNumber(nextQuestionNumber);
    }
  };

  const currentQuestion = questions[number];

  return (
    <>
      <GlobalStyle />
      <Wrapper>
        <h1>REACT QUIZ</h1>

        {(gameOver || userAnswers.length === TOTAL_QUESTIONS) && !loading ? (
          <button className="start" onClick={startTrivia}>
            {error ? "Try Again" : "Start"}
          </button>
        ) : null}

        {!gameOver ? <p className="score">Score: {score}</p> : null}

        {loading && <p role="status">Loading questions...</p>}

        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}

        {!loading && !gameOver && currentQuestion ? (
          <QuestionCard
            questionNr={number + 1}
            totalQuestions={TOTAL_QUESTIONS}
            question={currentQuestion.question}
            answers={currentQuestion.answers}
            userAnswer={userAnswers[number]}
            callback={checkAnswer}
          />
        ) : null}

        {!gameOver &&
        !loading &&
        userAnswers.length === number + 1 &&
        number !== TOTAL_QUESTIONS - 1 ? (
          <button className="next" onClick={nextQuestion}>
            Next Question
          </button>
        ) : null}
      </Wrapper>
    </>
  );
};

export default App;
