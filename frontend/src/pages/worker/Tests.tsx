import React, { useState } from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import TestTimer from '../../components/worker/TestTimer';
import ScoreBar from '../../components/shared/ScoreBar';
import { FileCheck, Trophy, ArrowRight } from 'lucide-react';

interface Question {
  id: string;
  text: string;
  options: string[];
  correct: string;
}

export const Tests: React.FC = () => {
  const [activeTest, setActiveTest] = useState<{ id: string; title: string; duration: number } | null>(null);
  const [testActive, setTestActive] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);

  const availableTests = [
    { id: 't_react', title: 'React.js Proficiency Test', duration: 10, totalQuestions: 3, passingScore: 70, skill: 'React' },
    { id: 't_ts', title: 'TypeScript Fundamentals', duration: 15, totalQuestions: 3, passingScore: 70, skill: 'TypeScript' },
  ];

  const mockQuestions: Record<string, Question[]> = {
    t_react: [
      { id: 'q1', text: 'Which hook should be used to memoize a computed value?', options: ['useEffect', 'useMemo', 'useCallback', 'useRef'], correct: 'useMemo' },
      { id: 'q2', text: 'What is the correct way to handle side effects in functional components?', options: ['componentDidMount', 'useState', 'useEffect', 'useReducer'], correct: 'useEffect' },
      { id: 'q3', text: 'Which dependency array choice triggers useEffect on EVERY render?', options: ['Empty array []', 'No array parameter', 'Array containing state variables', 'Array containing props'], correct: 'No array parameter' },
    ],
    t_ts: [
      { id: 'q1', text: 'What keyword defines a shape of an object that can be implemented by a class?', options: ['interface', 'type', 'class', 'enum'], correct: 'interface' },
      { id: 'q2', text: 'How do you define a type that can be one of several types?', options: ['Intersection type', 'Union type', 'Generics', 'Any'], correct: 'Union type' },
      { id: 'q3', text: 'What type represents values that will never occur?', options: ['void', 'any', 'unknown', 'never'], correct: 'never' },
    ],
  };

  const startTest = (id: string, title: string, duration: number) => {
    setActiveTest({ id, title, duration });
    setTestActive(true);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setResult(null);
  };

  const handleSelectOption = (questionId: string, option: string) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const submitAnswers = () => {
    if (!activeTest) return;
    const questions = mockQuestions[activeTest.id];
    let correctCount = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correct) {
        correctCount += 1;
      }
    });

    const score = Math.round((correctCount / questions.length) * 100);
    const passed = score >= 70;

    setResult({ score, passed });
    setTestActive(false);
  };

  const handleTimeExpired = () => {
    submitAnswers();
  };

  const activeQuestions = activeTest ? mockQuestions[activeTest.id] : [];

  return (
    <PageWrapper>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Verification Skill Assessments</h2>
          <p className="text-sm text-slate-400 mt-1">Complete automated tests to obtain verified competency badges</p>
        </div>

        {testActive && activeTest && (
          <div className="space-y-6 max-w-2xl p-6 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <h3 className="font-bold text-white text-base">{activeTest.title}</h3>
              <TestTimer durationMinutes={activeTest.duration} onTimeExpired={handleTimeExpired} />
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / activeQuestions.length) * 100}%` }}
              />
            </div>

            {/* Question info */}
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase">Question {currentQuestionIndex + 1} of {activeQuestions.length}</p>
              <p className="text-base text-slate-200 mt-2 font-semibold">{activeQuestions[currentQuestionIndex].text}</p>
            </div>

            {/* Options */}
            <div className="space-y-3">
              {activeQuestions[currentQuestionIndex].options.map((opt, i) => {
                const qId = activeQuestions[currentQuestionIndex].id;
                const isSelected = answers[qId] === opt;
                return (
                  <button
                    key={i}
                    onClick={() => handleSelectOption(qId, opt)}
                    className={`w-full p-4 rounded-xl border text-left text-sm font-medium transition-all ${
                      isSelected 
                        ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400 shadow-md shadow-indigo-550/5'
                        : 'bg-slate-950 border-slate-850 text-slate-350 hover:bg-slate-900 hover:border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center border-t border-slate-800 pt-4">
              <button
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex((prev) => prev - 1)}
                className="px-4 py-2 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-lg text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {currentQuestionIndex < activeQuestions.length - 1 ? (
                <button
                  disabled={!answers[activeQuestions[currentQuestionIndex].id]}
                  onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                  className="px-5 py-2 bg-indigo-650 hover:bg-indigo-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  disabled={!answers[activeQuestions[currentQuestionIndex].id]}
                  onClick={submitAnswers}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 shadow-md shadow-emerald-600/10"
                >
                  Submit Test
                </button>
              )}
            </div>
          </div>
        )}

        {/* Results Screen */}
        {result && activeTest && (
          <div className="max-w-md p-6 rounded-2xl border border-slate-850 bg-slate-900/60 text-center shadow-xl">
            {result.passed ? (
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto mb-4">
                <Trophy className="w-6 h-6" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto mb-4">
                <FileCheck className="w-6 h-6" />
              </div>
            )}

            <h3 className="text-lg font-bold text-white">
              {result.passed ? 'Congratulations, you passed!' : 'Test Not Passed'}
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
              {result.passed 
                ? `You have unlocked the verified badge for ${activeTest.title.replace(' Proficiency Test', '').replace(' Fundamentals', '')}.` 
                : 'Study some more and try again. You can re-take this test in 24 hours.'}
            </p>

            <div className="my-6">
              <ScoreBar score={result.score} maxScore={100} />
            </div>

            <button
              onClick={() => setResult(null)}
              className="px-6 py-2 bg-slate-850 hover:bg-slate-850/80 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Close Results
            </button>
          </div>
        )}

        {/* Available Tests List */}
        {!testActive && !result && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {availableTests.map((t) => (
              <div key={t.id} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                      <FileCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white leading-tight">{t.title}</h3>
                      <p className="text-xs text-slate-400 mt-1">{t.duration} mins • {t.totalQuestions} questions</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-450 mt-4 leading-relaxed">
                    Evaluates basic syntax, patterns, and practical execution competencies. Correct solutions grant automated platform endorsements.
                  </p>
                </div>
                <button
                  onClick={() => startTest(t.id, t.title, t.duration)}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl mt-6 transition-all"
                >
                  Start Assessment
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  );
};
export default Tests;
