import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileBarChart2,
  Lightbulb,
  Printer,
  Star,
} from 'lucide-react';
import {
  ASSESSMENT_DOMAINS,
  buildStudentReport,
  ClassroomGroup,
  ClassroomState,
  MasteryStatus,
  RecommendationItem,
} from '../../utils/classroomStore';
import { downloadIndividualReportHtml } from '../../utils/offlineResources';
import { exportAssessmentSummaryPdf } from '../../utils/pdfExport';
import { extractWeakPhonemeKeys } from '../../utils/recommendations';
import { AppSection } from '../DashboardView';

interface StudentReportPanelProps {
  classroom: ClassroomState;
  selectedStudentId: string | null;
  onSelectStudentId: (id: string) => void;
  onNavigateApp: (section: AppSection, stage?: number) => void;
  onOpenAssessment: (studentId: string) => void;
  onGoToStudents: () => void;
}

const STATUS_STYLE: Record<MasteryStatus, string> = {
  'Not Started': 'bg-[#F1F5F9] border-[#CBD5E1] text-[#64748B]',
  Learning: 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]',
  Practising: 'bg-[#E0F2FE] border-[#7DD3FC] text-[#0369A1]',
  Mastered: 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]',
};

export const StudentReportPanel: React.FC<StudentReportPanelProps> = ({
  classroom,
  selectedStudentId,
  onSelectStudentId,
  onNavigateApp,
  onOpenAssessment,
  onGoToStudents,
}) => {
  const student =
    classroom.students.find((s) => s.id === selectedStudentId) ??
    classroom.students[0] ??
    null;

  if (!student) {
    return (
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-8 text-center space-y-4">
        <FileBarChart2 className="w-10 h-10 text-[#0369A1] mx-auto" aria-hidden="true" />
        <h2 className="text-2xl font-bold text-[#0F172A]">No Student Selected Yet</h2>
        <p className="text-sm text-[#475569] max-w-md mx-auto">
          Add a student in the Student Roster to view individual sound mastery, blending performance, reading level, and tailored practice suggestions.
        </p>
        <button
          type="button"
          onClick={onGoToStudents}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D9488] text-white text-sm font-bold cursor-pointer"
        >
          Go to Student Roster
        </button>
      </section>
    );
  }

  const report = buildStudentReport(student, classroom.assessments);
  const weakPhonemes = extractWeakPhonemeKeys(student, classroom.assessments);
  const className =
    classroom.classes.find((c: ClassroomGroup) => c.id === student.classId)?.name ??
    'Assigned Class';

  const handleLaunchRecommendation = (rec: RecommendationItem) => {
    onNavigateApp(rec.targetSection, rec.targetStage);
  };

  const personalMilestones = [
    { label: 'Started Phonics Journey', earned: student.completedLessons.length >= 1 || classroom.assessments.some((a) => a.studentId === student.id) },
    { label: '5+ Sounds Mastered', earned: report.soundsMastered.length >= 5 },
    { label: 'Blending Explorer', earned: report.blendingPerformance.status === 'Practising' || report.blendingPerformance.status === 'Mastered' },
    { label: 'Story Reader Milestone', earned: student.passagesCompleted.length >= 1 },
    { label: '10+ Stars Collected', earned: student.starsEarned >= 10 },
  ];

  return (
    <div className="space-y-6">
      {/* Selector & Export Bar */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="report-student-select" className="block text-xs font-bold text-[#64748B] mb-1">
              Student Progress Report
            </label>
            <select
              id="report-student-select"
              value={student.id}
              onChange={(e) => onSelectStudentId(e.target.value)}
              className="min-h-[42px] px-4 rounded-xl border border-[#CBD5E1] bg-white text-sm font-bold text-[#0F172A]"
            >
              {classroom.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenAssessment(student.id)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#6D28D9] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            <span>Run Check</span>
          </button>

          <button
            type="button"
            onClick={() => downloadIndividualReportHtml(report, className)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download A4 Report</span>
          </button>

          <button
            type="button"
            onClick={() => exportAssessmentSummaryPdf(report, className, weakPhonemes)}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#A995EF] bg-[#F5F3FF] hover:bg-[#EDE9FE] text-[#5B44B8] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Export Branded PDF</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print Page</span>
          </button>
        </div>
      </div>

      {/* Printable A4 Report Card */}
      <article className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-8 print:border-0 print:p-0 print-avoid-break">
        {/* Header Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#20BFA9] to-[#3979E8] text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0 shadow-xs">
              {student.name.trim().charAt(0).toUpperCase() || 'S'}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#20BFA9]">
                Winkey Words Individual Progress Report · {className}
              </p>
              <h2 className="text-3xl font-bold text-[#0F172A] mt-1">{student.name}</h2>
              <p className="text-sm text-[#475569] mt-1">
                Current Reading Level: <strong className="text-[#0F172A]">{report.overallReadingLevel}</strong> · Completed Lessons: <strong className="tabular-nums text-[#0F172A]">{student.completedLessons.length}</strong> · Passages Read: <strong className="tabular-nums text-[#0F172A]">{student.passagesCompleted.length}</strong>
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-5 py-3 flex items-center gap-3 self-start">
            <Star className="w-6 h-6 fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
            <div>
              <p className="font-display text-2xl font-extrabold text-[#0F172A] tabular-nums">
                {student.starsEarned} Stars
              </p>
              <p className="text-xs text-[#92400E] font-semibold">Encouragement &amp; effort total</p>
            </div>
          </div>
        </div>

        {/* Key Performance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5">
            <p className="text-xs font-bold text-[#64748B]">Blending Performance</p>
            <p className="font-display text-2xl font-extrabold text-[#0F172A]">
              {report.blendingPerformance.status}
            </p>
            <p className="text-xs text-[#475569] tabular-nums">
              {report.blendingPerformance.evidenceCount > 0
                ? `${report.blendingPerformance.accuracy}% avg across ${report.blendingPerformance.evidenceCount} check(s)`
                : 'No blending checks logged yet'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5">
            <p className="text-xs font-bold text-[#64748B]">Segmenting Performance</p>
            <p className="font-display text-2xl font-extrabold text-[#0F172A]">
              {report.segmentingPerformance.status}
            </p>
            <p className="text-xs text-[#475569] tabular-nums">
              {report.segmentingPerformance.evidenceCount > 0
                ? `${report.segmentingPerformance.accuracy}% avg across ${report.segmentingPerformance.evidenceCount} check(s)`
                : 'No segmenting checks logged yet'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5">
            <p className="text-xs font-bold text-[#64748B]">Words Read Correctly</p>
            <p className="font-display text-2xl font-extrabold text-[#0F172A] tabular-nums">
              {report.wordsReadCorrectly.length}
            </p>
            <p className="text-xs text-[#475569] truncate">
              {report.wordsReadCorrectly.length > 0
                ? report.wordsReadCorrectly.slice(-5).join(', ')
                : 'Words appear as pupil practises'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5">
            <p className="text-xs font-bold text-[#64748B]">Suggested Next Activity</p>
            <p className="text-sm font-bold text-[#0D9488] leading-snug">
              {report.nextSuggestedActivity.title}
            </p>
            <button
              type="button"
              onClick={() => handleLaunchRecommendation(report.nextSuggestedActivity)}
              className="text-xs font-bold text-[#0369A1] hover:underline inline-flex items-center gap-1 cursor-pointer print:hidden"
            >
              <span>Launch Activity</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Sounds Mastered vs Sounds Requiring Practice */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-[#86EFAC] bg-[#F0FDF4] p-5 space-y-2">
            <h3 className="text-base font-bold text-[#166534]">
              Sounds &amp; Patterns Mastered ({report.soundsMastered.length})
            </h3>
            {report.soundsMastered.length > 0 ? (
              <p className="font-display text-lg font-bold text-[#0F172A]">
                {report.soundsMastered.join(' · ')}
              </p>
            ) : (
              <p className="text-sm text-[#475569]">
                Sounds appear here after consistent accuracy across practice and checks.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5 space-y-2">
            <h3 className="text-base font-bold text-[#92400E]">
              Sounds Requiring Extra Practice ({report.soundsRequiringPractice.length})
            </h3>
            {report.soundsRequiringPractice.length > 0 ? (
              <p className="font-display text-lg font-bold text-[#0F172A]">
                {report.soundsRequiringPractice.join(' · ')}
              </p>
            ) : (
              <p className="text-sm text-[#475569]">
                No flagged struggle sounds at this time.
              </p>
            )}
          </div>
        </div>

        {/* 10 Phonics Skill Statuses (Evidence-based) */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xl font-bold text-[#0F172A]">
              10-Domain Skill Mastery Status
            </h3>
            <span className="text-xs text-[#64748B]">
              Mastered requires 2+ separate checks/practice sessions at ≥80% accuracy
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {ASSESSMENT_DOMAINS.map((meta) => {
              const st = report.domainStatuses[meta.id];
              return (
                <div
                  key={meta.id}
                  className={`rounded-2xl border p-4 space-y-1.5 ${STATUS_STYLE[st.status]}`}
                >
                  <p className="text-xs font-bold">{meta.label}</p>
                  <p className="font-display text-lg font-extrabold">{st.status}</p>
                  <p className="text-[11px] font-medium tabular-nums">
                    {st.evidenceCount > 0
                      ? `${st.avgAccuracy}% · ${st.evidenceCount} check(s)`
                      : 'No checks yet'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Automatic Practice Recommendations */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[#D97706]" aria-hidden="true" />
            <h3 className="text-xl font-bold text-[#0F172A]">
              Automatic Practice Recommendations
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-base font-bold text-[#0F172A]">{rec.title}</p>
                  <p className="text-sm text-[#475569]">{rec.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleLaunchRecommendation(rec)}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1.5 self-start cursor-pointer print:hidden"
                >
                  <span>{rec.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Encouraging Milestones (Non-competitive) */}
        <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#7C3AED]" aria-hidden="true" />
            <h3 className="text-lg font-bold text-[#0F172A]">Personal Reading Milestones</h3>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {personalMilestones.map((m) => (
              <div
                key={m.label}
                className={`rounded-xl border px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 ${
                  m.earned
                    ? 'bg-[#F3E8FF] border-[#D8B4FE] text-[#6D28D9]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
};
