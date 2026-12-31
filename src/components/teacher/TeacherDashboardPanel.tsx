import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Users,
} from 'lucide-react';
import { READING_LIBRARY_PASSAGES } from '../../data/phase2PhonicsData';
import {
  ASSESSMENT_DOMAINS,
  buildStudentReport,
  ClassroomState,
} from '../../utils/classroomStore';

interface TeacherDashboardPanelProps {
  classroom: ClassroomState;
  globalLessonsCompleted: number;
  globalStagesCompleted: number;
  onSelectStudentReport: (studentId: string) => void;
  onStartAssessmentForStudent: (studentId: string) => void;
  onGoToStudentsTab: () => void;
  onLoadSampleClass: () => void;
}

export const TeacherDashboardPanel: React.FC<TeacherDashboardPanelProps> = ({
  classroom,
  globalLessonsCompleted,
  globalStagesCompleted,
  onSelectStudentReport,
  onStartAssessmentForStudent,
  onGoToStudentsTab,
  onLoadSampleClass,
}) => {
  const reports = classroom.students.map((stu) =>
    buildStudentReport(stu, classroom.assessments)
  );

  const totalStudents = classroom.students.length;
  const studentLessonsSum = classroom.students.reduce(
    (sum, s) => sum + s.completedLessons.length,
    0
  );
  const lessonsCompletedDisplay =
    totalStudents > 0 ? studentLessonsSum : globalLessonsCompleted;

  const uniqueStagesAcrossClass = new Set<number>();
  classroom.students.forEach((s) =>
    s.stagesCompleted.forEach((st) => uniqueStagesAcrossClass.add(st))
  );
  const stagesCompletedDisplay =
    totalStudents > 0 ? uniqueStagesAcrossClass.size : globalStagesCompleted;

  const studentsNeedingSupport = reports.filter((r) => r.needsSupport);

  // Class reading progress: average passages read / total passages or percentage
  const avgPassagesRead =
    totalStudents > 0
      ? Math.round(
          (classroom.students.reduce(
            (sum, s) => sum + s.passagesCompleted.length,
            0
          ) /
            (totalStudents * READING_LIBRARY_PASSAGES.length)) *
            100
        )
      : 0;

  const recentAssessments = [...classroom.assessments]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  // Domain average accuracy across assessed students for simple visual chart
  const domainChartRows = ASSESSMENT_DOMAINS.map((meta) => {
    const domainAttempts = classroom.assessments.filter((a) => a.domain === meta.id);
    const avg =
      domainAttempts.length > 0
        ? Math.round(
            domainAttempts.reduce((sum, a) => sum + a.accuracy, 0) /
              domainAttempts.length
          )
        : 0;
    return {
      ...meta,
      count: domainAttempts.length,
      avg,
    };
  });

  if (totalStudents === 0) {
    return (
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-8 sm:p-10 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#E0F2FE] text-[#0369A1] flex items-center justify-center mx-auto">
          <Users className="w-7 h-7" aria-hidden="true" />
        </div>
        <div className="space-y-2 max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Set Up Your Classroom Roster
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">
            Add student names and classes (stored safely on this device with no student emails or logins required), or load a 3-student sample class to explore the Teacher Dashboard right away.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGoToStudentsTab}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-sm cursor-pointer"
          >
            Add First Student
          </button>
          <button
            type="button"
            onClick={onLoadSampleClass}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#6D28D9] border border-[#D8B4FE] font-bold text-sm cursor-pointer"
          >
            Load Sample Demo Class
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          {
            label: 'Total Students',
            value: `${totalStudents}`,
            sub: `${classroom.classes.length} active class${classroom.classes.length === 1 ? '' : 'es'}`,
            accent: 'border-t-4 border-t-[#0284C7]',
            icon: <Users className="w-4 h-4 text-[#0369A1]" aria-hidden="true" />,
          },
          {
            label: 'Lessons Completed',
            value: `${lessonsCompletedDisplay}`,
            sub: 'Across all class pupils',
            accent: 'border-t-4 border-t-[#0D9488]',
            icon: <GraduationCap className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />,
          },
          {
            label: 'Needing Support',
            value: `${studentsNeedingSupport.length}`,
            sub:
              studentsNeedingSupport.length > 0
                ? 'Recommended for revision'
                : 'All pupils on track',
            accent: 'border-t-4 border-t-[#F59E0B]',
            icon: <AlertCircle className="w-4 h-4 text-[#B45309]" aria-hidden="true" />,
          },
          {
            label: 'Stages Completed',
            value: `${stagesCompletedDisplay} / 20`,
            sub: 'Curriculum stages reached',
            accent: 'border-t-4 border-t-[#16A34A]',
            icon: <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />,
          },
          {
            label: 'Class Reading',
            value: `${avgPassagesRead}%`,
            sub: 'Reading library progress',
            accent: 'border-t-4 border-t-[#7C3AED]',
            icon: <BookOpenCheck className="w-4 h-4 text-[#7C3AED]" aria-hidden="true" />,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className={`bg-white rounded-2xl border border-[#CBD5E1] p-5 space-y-1.5 shadow-2xs ${kpi.accent}`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#475569]">{kpi.label}</p>
              {kpi.icon}
            </div>
            <p className="font-display text-3xl font-extrabold text-[#0F172A] tabular-nums">
              {kpi.value}
            </p>
            <p className="text-xs text-[#64748B]">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Main Split: Domain Mastery Chart + Students Needing Support */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Domain Mastery Chart */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A]">
                Class Phonics Domain Performance
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                Average accuracy across all 10 phonics assessment areas.
              </p>
            </div>
            <span className="text-xs font-bold text-[#0D9488] tabular-nums">
              {classroom.assessments.length} Checks Logged
            </span>
          </div>

          <div className="space-y-3">
            {domainChartRows.map((row) => {
              const barColor =
                row.count === 0
                  ? 'bg-[#CBD5E1]'
                  : row.avg >= 80
                  ? 'bg-[#16A34A]'
                  : row.avg >= 65
                  ? 'bg-[#0EA5E9]'
                  : 'bg-[#F59E0B]';
              return (
                <div key={row.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-semibold text-[#0F172A]">{row.label}</span>
                    <span className="font-bold text-[#475569] tabular-nums">
                      {row.count > 0 ? `${row.avg}% (${row.count})` : 'Not checked'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${row.count > 0 ? Math.max(8, row.avg) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Students Needing Support + Class Reading Progress */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#0F172A]">
                Students Needing Support
              </h2>
              <span className="text-xs font-bold text-[#B45309] tabular-nums">
                {studentsNeedingSupport.length} Flagged
              </span>
            </div>

            {studentsNeedingSupport.length === 0 ? (
              <p className="text-sm text-[#475569] py-3">
                Every student currently meets expectations on their logged phonics checks.
              </p>
            ) : (
              <div className="space-y-3">
                {studentsNeedingSupport.map((rep) => (
                  <div
                    key={rep.student.id}
                    className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-full bg-[#F59E0B] text-white font-display font-extrabold text-sm flex items-center justify-center shrink-0">
                          {rep.student.name.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-[#0F172A] truncate">{rep.student.name}</p>
                          <p className="text-xs text-[#92400E] truncate">
                            {rep.soundsRequiringPractice.length > 0
                              ? `Focus sounds: ${rep.soundsRequiringPractice.slice(0, 4).join(', ')}`
                              : rep.nextSuggestedActivity.title}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectStudentReport(rep.student.id)}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-[#F59E0B] text-xs font-bold text-[#B45309] hover:bg-[#FEF3C7] inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <span>Report</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Class Reading Progress Breakdown */}
          <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">Class Reading Progress</h2>
            <div className="space-y-3">
              {classroom.classes.map((cls) => {
                const members = classroom.students.filter((s) => s.classId === cls.id);
                const pct =
                  members.length > 0
                    ? Math.round(
                        (members.reduce((sum, m) => sum + m.passagesCompleted.length, 0) /
                          (members.length * READING_LIBRARY_PASSAGES.length)) *
                          100
                      )
                    : 0;
                return (
                  <div key={cls.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-bold text-[#0F172A]">
                        {cls.name} · {members.length} pupil{members.length === 1 ? '' : 's'}
                      </span>
                      <span className="font-bold text-[#0D9488] tabular-nums">{pct}%</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0D9488]"
                        style={{ width: `${Math.max(members.length > 0 ? 4 : 0, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Recent Assessment Results */}
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#7C3AED]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#0F172A]">Recent Assessment Results</h2>
          </div>
          <span className="text-xs font-medium text-[#64748B]">
            Sorted newest first
          </span>
        </div>

        {recentAssessments.length === 0 ? (
          <div className="py-6 text-center space-y-3">
            <p className="text-sm text-[#475569]">
              No individual phonics checks have been recorded yet.
            </p>
            <button
              type="button"
              onClick={() => onStartAssessmentForStudent(classroom.students[0].id)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-bold cursor-pointer"
            >
              Run First Assessment
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-bold text-[#64748B]">
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Skill Area</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4">Score</th>
                  <th className="py-3 pr-4">Status Signal</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {recentAssessments.map((att) => {
                  const stu = classroom.students.find((s) => s.id === att.studentId);
                  const domainMeta = ASSESSMENT_DOMAINS.find((d) => d.id === att.domain);
                  const good = att.accuracy >= 80;
                  const mid = att.accuracy >= 65 && att.accuracy < 80;
                  return (
                    <tr key={att.id}>
                      <td className="py-3 pr-4 font-bold text-[#0F172A]">
                        {stu?.name ?? 'Student'}
                      </td>
                      <td className="py-3 pr-4 text-[#334155]">
                        {domainMeta?.label ?? att.domain}
                      </td>
                      <td className="py-3 pr-4 text-xs text-[#64748B]">
                        {att.mode === 'oral-check' ? 'Oral Teacher Check' : 'Short Quiz'}
                      </td>
                      <td className="py-3 pr-4 font-bold tabular-nums text-[#0F172A]">
                        {att.score}/{att.total} ({att.accuracy}%)
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`text-xs font-bold ${
                            good
                              ? 'text-[#16A34A]'
                              : mid
                              ? 'text-[#0284C7]'
                              : 'text-[#B45309]'
                          }`}
                        >
                          {good ? 'Strong Check' : mid ? 'Practising' : 'Needs Support'}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {stu && (
                          <button
                            type="button"
                            onClick={() => onSelectStudentReport(stu.id)}
                            className="text-xs font-bold text-[#0D9488] hover:underline cursor-pointer"
                          >
                            View Report
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
