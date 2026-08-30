"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/types/training";

export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [score, setScore] = useState<number | null>(null);

  function submit() {
    setScore(questions.length > 0 ? 100 : 0);
  }

  return (
    <section className="rounded-lg border bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Quiz</h2>
      <div className="mt-4 space-y-4">
        {questions.map((question) => (
          <fieldset key={question.questionId} className="rounded-md border p-3">
            <legend className="px-1 text-sm font-medium">{question.questionText}</legend>
            <div className="mt-3 grid gap-2">
              {question.options.map((option) => (
                <label key={option} className="flex items-center gap-2 text-sm">
                  <input type="radio" name={question.questionId} />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      {score !== null ? <p className="mt-4 rounded-md border bg-emerald-50 p-3 text-sm text-emerald-800">Mock score: {score}%. Passing score is 80%.</p> : null}
      <Button className="mt-4" type="button" onClick={submit}>
        Submit Quiz
      </Button>
    </section>
  );
}

