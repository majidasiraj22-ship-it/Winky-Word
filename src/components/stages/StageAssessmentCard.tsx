import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Sparkles, Star } from 'lucide-react';
import { StageAssessmentQuestion } from '../../data/phase2PhonicsData';
import { AudioSpeed, playSuccessChime, playTryAgainTone } from '../../utils/phonicsAudio';
import { SpeakerButton } from '../SpeakerButton';

interface StageAssessmentCardProps {
  stage: number;
  questions: StageAssessmentQuestion[];
  audioSpeed: AudioSpeed;
  passed: boolean;
  onPassed: (stage: number) => void;
}

export const StageAssessmentCard: React.FC<StageAssessmentCardProps> = ({
  stage,
  questions,
  audioSpeed,
  passed,
  onPassed,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [correctMap, setCorrectMap] = useState<Record<string, boolean>>({});
  const [celebrating, setCelebrating] = useState(false);

  const handleSelectOption = (q: StageAssessmentQuestion, optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
    const isRight = optIdx === q.answerIndex;
    const nextCorrect = { ...correctMap, [q.id]: isRight };
    setCorrectMap(nextCorrect);

    if (isRight) {
      playSuccessChime();
      const allCorrect = questions.every((item) => nextCorrect[item.id]);
      if (allCorrect) {
        setCelebrating(true);
        onPassed(stage);
      }
    } else {
      playTryAgainTone();
    }
  };

  return (
    <section className="rounded-[2rem] border-2 border-[#DDD6FE] bg-gradient-to-br from-[#F5F3FF] via-white to-[#FFFBEB] p-6 sm:p-8 space-y-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE9FE] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#7C3AED] text-white flex items-center justify-center">
            <HelpCircle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-xl font-extrabold text-[#0F172A]">
              Stage {stage} Star Challenge
            </h3>
            <p className="text-xs font-medium text-[#475569]">
              Answer both questions correctly to unlock stars for Stage {stage}!
            </p>
          </div>
        </div>

        {(passed || celebrating) && (
          <div className="inline-flex items-center gap-2 bg-[#DCFCE7] border-2 border-[#4ADE80] rounded-2xl px-4 py-2 text-sm font-extrabold text-[#166534] animate-star-pop">
            <Star className="w-4 h-4 fill-[#FACC15] text-[#D97706]" aria-hidden="true" />
            <span>Stage {stage} Mastered! +2 Stars</span>
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {questions.map((q, idx) => {
          const chosen = answers[q.id];
          const isCorrect = correctMap[q.id];
          return (
            <div
              key={q.id}
              className="rounded-3xl border-2 border-[#E2E8F0] bg-white p-5 space-y-4 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-base font-bold text-[#0F172A]">
                  {idx + 1}. {q.prompt}
                </p>
                {q.audioWord && (
                  <SpeakerButton
                    mode="word"
                    value={q.audioWord}
                    label="Hear"
                    speed={audioSpeed}
                    variant="secondary"
                    size="sm"
                  />
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const selected = chosen === optIdx;
                  const rightSelected = selected && isCorrect;
                  const wrongSelected = selected && !isCorrect;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectOption(q, optIdx)}
                      className={`btn-tactile min-h-[46px] px-4 py-2 rounded-2xl font-display font-extrabold text-base border-2 transition-colors cursor-pointer ${
                        rightSelected
                          ? 'bg-[#DCFCE7] border-[#22C55E] text-[#166534]'
                          : wrongSelected
                          ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                          : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] hover:border-[#7C3AED] hover:bg-[#F5F3FF]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {chosen !== undefined && (
                <p
                  role="status"
                  className={`text-sm font-bold inline-flex items-center gap-1.5 ${
                    isCorrect ? 'text-[#166534]' : 'text-[#92400E]'
                  }`}
                >
                  {isCorrect ? (
                    <>
                      <Sparkles className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                      <span>{q.explanation}</span>
                    </>
                  ) : (
                    <span>↺ Good try — read the clue again and pick another choice!</span>
                  )}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
