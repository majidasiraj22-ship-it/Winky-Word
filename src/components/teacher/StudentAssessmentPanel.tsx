import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FileBarChart2,
  HelpCircle,
  Mic,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ASSESSMENT_BANK } from '../../data/assessmentBank';
import {
  ASSESSMENT_DOMAINS,
  AssessmentAttempt,
  AssessmentDomain,
  StudentRecord,
} from '../../utils/classroomStore';
import {
  AudioSpeed,
  playBlendingSequence,
  playPhoneme,
  playSuccessChime,
  playTryAgainTone,
  speakText,
  speakWord,
} from '../../utils/phonicsAudio';

interface StudentAssessmentPanelProps {
  students: StudentRecord[];
  selectedStudentId: string | null;
  onSelectStudentId: (id: string) => void;
  audioSpeed: AudioSpeed;
  onSaveAttempt: (attempt: Omit<AssessmentAttempt, 'id' | 'date'>) => void;
  onOpenReport: (studentId: string) => void;
  onGoToStudents: () => void;
}

export const StudentAssessmentPanel: React.FC<StudentAssessmentPanelProps> = ({
  students,
  selectedStudentId,
  onSelectStudentId,
  audioSpeed,
  onSaveAttempt,
  onOpenReport,
  onGoToStudents,
}) => {
  const [domain, setDomain] = useState<AssessmentDomain>('letter-sound');
  const [mode, setMode] = useState<'quiz' | 'oral-check'>('quiz');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [oralMarks, setOralMarks] = useState<Record<string, 'correct' | 'practice'>>({});
  const [teacherNote, setTeacherNote] = useState('');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const activeStudent =
    students.find((s) => s.id === selectedStudentId) ?? students[0] ?? null;

  const currentDomainMeta =
    ASSESSMENT_DOMAINS.find((d) => d.id === domain) ?? ASSESSMENT_DOMAINS[0];
  const bank = ASSESSMENT_BANK[domain];

  const handleDomainOrModeChange = (
    nextDomain: AssessmentDomain,
    nextMode: 'quiz' | 'oral-check'
  ) => {
    setDomain(nextDomain);
    setMode(nextMode);
    setQuizAnswers({});
    setOralMarks({});
    setTeacherNote('');
    setSavedBanner(null);
  };

  const playPromptAudio = (
    audioType: 'phoneme' | 'word' | 'blend' | 'sentence' | 'none',
    audioValue: string,
    blendPhonemes?: string[]
  ) => {
    if (audioType === 'phoneme') {
      playPhoneme(audioValue, audioSpeed);
    } else if (audioType === 'word') {
      speakWord(audioValue, audioSpeed);
    } else if (audioType === 'sentence') {
      speakText(audioValue, audioSpeed);
    } else if (audioType === 'blend' && blendPhonemes) {
      playBlendingSequence(blendPhonemes, audioValue, {}, audioSpeed);
    }
  };

  const handleSaveQuiz = () => {
    if (!activeStudent) return;
    const items = bank.quizItems;
    const itemsCorrect: string[] = [];
    const itemsIncorrect: string[] = [];

    items.forEach((q) => {
      if (quizAnswers[q.id] === q.answerIndex) {
        itemsCorrect.push(q.itemTag);
      } else {
        itemsIncorrect.push(q.itemTag);
      }
    });

    const score = itemsCorrect.length;
    const total = items.length;
    const accuracy = Math.round((score / total) * 100);

    onSaveAttempt({
      studentId: activeStudent.id,
      domain,
      mode: 'quiz',
      score,
      total,
      accuracy,
      itemsCorrect,
      itemsIncorrect,
      teacherNote: teacherNote.trim() || undefined,
    });

    playSuccessChime();
    setSavedBanner(
      `Saved ${currentDomainMeta.label} quiz for ${activeStudent.name}: ${score}/${total} (${accuracy}%).`
    );
  };

  const handleSaveOralCheck = () => {
    if (!activeStudent) return;
    const items = bank.oralItems;
    const itemsCorrect: string[] = [];
    const itemsIncorrect: string[] = [];

    items.forEach((it) => {
      if (oralMarks[it.id] === 'correct') {
        itemsCorrect.push(it.itemTag);
      } else if (oralMarks[it.id] === 'practice') {
        itemsIncorrect.push(it.itemTag);
      }
    });

    const markedCount = itemsCorrect.length + itemsIncorrect.length;
    if (markedCount === 0) return;

    const score = itemsCorrect.length;
    const total = markedCount;
    const accuracy = Math.round((score / total) * 100);

    onSaveAttempt({
      studentId: activeStudent.id,
      domain,
      mode: 'oral-check',
      score,
      total,
      accuracy,
      itemsCorrect,
      itemsIncorrect,
      teacherNote: teacherNote.trim() || undefined,
    });

    playSuccessChime();
    setSavedBanner(
      `Saved oral check for ${activeStudent.name}: ${score}/${total} (${accuracy}%).`
    );
  };

  if (!activeStudent) {
    return (
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-8 text-center space-y-4">
        <ClipboardCheck className="w-10 h-10 text-[#7C3AED] mx-auto" aria-hidden="true" />
        <h2 className="text-2xl font-bold text-[#0F172A]">Add a Student to Begin Assessments</h2>
        <p className="text-sm text-[#475569] max-w-md mx-auto">
          Create a student profile first so quiz scores and oral teacher checks are saved to their individual progress report.
        </p>
        <button
          type="button"
          onClick={onGoToStudents}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D9488] text-white font-bold text-sm cursor-pointer"
        >
          Go to Student Roster
        </button>
      </section>
    );
  }

  const allQuizAnswered = bank.quizItems.every((q) => quizAnswers[q.id] !== undefined);
  const oralMarkedCount = Object.keys(oralMarks).length;

  return (
    <div className="space-y-6">
      {/* Assessment Controls Bar */}
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label htmlFor="assess-student-select" className="block text-xs font-bold text-[#64748B] mb-1">
                Student Being Assessed
              </label>
              <select
                id="assess-student-select"
                value={activeStudent.id}
                onChange={(e) => {
                  onSelectStudentId(e.target.value);
                  setQuizAnswers({});
                  setOralMarks({});
                  setSavedBanner(null);
                }}
                className="min-h-[42px] px-4 rounded-xl border border-[#CBD5E1] bg-white text-sm font-bold text-[#0F172A]"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-bold text-[#64748B] mb-1">
                Check Format
              </span>
              <div className="inline-flex p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => handleDomainOrModeChange(domain, 'quiz')}
                  className={`min-h-[36px] px-3.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    mode === 'quiz' ? 'bg-[#0D9488] text-white' : 'text-[#475569]'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Short Quiz</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDomainOrModeChange(domain, 'oral-check')}
                  className={`min-h-[36px] px-3.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    mode === 'oral-check' ? 'bg-[#7C3AED] text-white' : 'text-[#475569]'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Oral Teacher Check</span>
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenReport(activeStudent.id)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 self-start lg:self-end cursor-pointer"
          >
            <FileBarChart2 className="w-4 h-4" aria-hidden="true" />
            <span>Open {activeStudent.name}&apos;s Report</span>
          </button>
        </div>

        {/* 10 Domain Selector */}
        <div>
          <p className="text-xs font-bold text-[#64748B] mb-2">
            Choose Phonics Skill Area (10 Assessments)
          </p>
          <div className="flex flex-wrap gap-2">
            {ASSESSMENT_DOMAINS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleDomainOrModeChange(item.id, mode)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  domain === item.id
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:border-[#0D9488]'
                }`}
              >
                {item.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Active Assessment Workspace */}
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <p className="text-xs font-bold text-[#7C3AED]">
              {mode === 'quiz' ? 'Interactive Student Quiz' : '1-on-1 Oral Teacher Observation'} · Repeated Evidence Required for Mastery
            </p>
            <h2 className="text-2xl font-bold text-[#0F172A] mt-0.5">
              {currentDomainMeta.label}
            </h2>
            <p className="text-sm text-[#475569] mt-0.5">{currentDomainMeta.description}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              setQuizAnswers({});
              setOralMarks({});
              setSavedBanner(null);
            }}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#475569] hover:text-[#0F172A] inline-flex items-center gap-1.5 self-start cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Check</span>
          </button>
        </div>

        {mode === 'quiz' ? (
          <div className="space-y-4">
            {bank.quizItems.map((q, idx) => {
              const selected = quizAnswers[q.id];
              const isCorrect = selected === q.answerIndex;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-base font-bold text-[#0F172A]">
                        {idx + 1}. {q.prompt}
                      </p>
                      {q.displayCue && (
                        <p className="font-display text-2xl font-extrabold text-[#0D9488] tracking-wide">
                          {q.displayCue}
                        </p>
                      )}
                    </div>

                    {q.audioType !== 'none' && (
                      <button
                        type="button"
                        onClick={() => playPromptAudio(q.audioType, q.audioValue, q.blendPhonemes)}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-[#CCFBF1] hover:bg-[#99F6E4] text-[#0F766E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                        <span>Play Prompt</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const picked = selected === optIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                            if (optIdx === q.answerIndex) playSuccessChime();
                            else playTryAgainTone();
                          }}
                          className={`min-h-[44px] px-4 py-2 rounded-xl border font-semibold text-sm transition-colors cursor-pointer ${
                            picked && isCorrect
                              ? 'bg-[#DCFCE7] border-[#22C55E] text-[#166534]'
                              : picked && !isCorrect
                              ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                              : 'bg-white border-[#CBD5E1] text-[#0F172A] hover:border-[#0D9488]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {selected !== undefined && (
                    <p className={`text-xs font-semibold ${isCorrect ? 'text-[#166534]' : 'text-[#92400E]'}`}>
                      {isCorrect ? `✓ ${q.explanation}` : 'Recorded for review — encourage another try or note in report.'}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {bank.oralItems.map((item, idx) => {
              const mark = oralMarks[item.id];
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-[#64748B]">
                      Item {idx + 1} · {item.teacherPrompt}
                    </p>
                    <p className="font-display text-2xl font-extrabold text-[#0F172A]">
                      {item.displayText}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.audioType !== 'none' && (
                      <button
                        type="button"
                        onClick={() =>
                          playPromptAudio(item.audioType, item.audioValue, item.blendPhonemes)
                        }
                        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Model</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setOralMarks((prev) => ({ ...prev, [item.id]: 'correct' }))}
                      className={`min-h-[40px] px-4 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                        mark === 'correct'
                          ? 'bg-[#DCFCE7] border-[#22C55E] text-[#166534]'
                          : 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#22C55E]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Got It</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOralMarks((prev) => ({ ...prev, [item.id]: 'practice' }))}
                      className={`min-h-[40px] px-4 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                        mark === 'practice'
                          ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                          : 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#F59E0B]'
                      }`}
                    >
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Needs Practice</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Teacher Observation Note + Save */}
        <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
          <div>
            <label htmlFor="assess-teacher-note" className="block text-xs font-bold text-[#334155] mb-1">
              Optional Teacher Observation Note
            </label>
            <input
              id="assess-teacher-note"
              type="text"
              value={teacherNote}
              onChange={(e) => setTeacherNote(e.target.value)}
              placeholder="e.g. Read smoothly on familiar CVC words; paused on short /i/."
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {mode === 'quiz' ? (
              <button
                type="button"
                disabled={!allQuizAnswered}
                onClick={handleSaveQuiz}
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 text-white text-sm font-bold cursor-pointer"
              >
                {allQuizAnswered
                  ? `Save Quiz Result for ${activeStudent.name}`
                  : `Answer all ${bank.quizItems.length} questions to save`}
              </button>
            ) : (
              <button
                type="button"
                disabled={oralMarkedCount === 0}
                onClick={handleSaveOralCheck}
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-bold cursor-pointer"
              >
                {oralMarkedCount > 0
                  ? `Save Oral Check (${oralMarkedCount} items marked)`
                  : 'Mark at least 1 item above to save'}
              </button>
            )}

            {savedBanner && (
              <div className="flex items-center gap-3">
                <span role="status" className="text-sm font-bold text-[#15803D]">
                  ✓ {savedBanner}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenReport(activeStudent.id)}
                  className="text-sm font-bold text-[#0369A1] hover:underline cursor-pointer"
                >
                  View Updated Report →
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
