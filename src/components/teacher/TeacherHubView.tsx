import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  ClipboardCheck,
  FileBarChart2,
  Languages,
  Presentation,
  Printer,
  Users,
  Volume2,
} from 'lucide-react';
import { EnglishAccent } from '../../data/audioCatalog';
import { BILINGUAL_CONCEPT_CARDS, TEACHER_UI_BILINGUAL } from '../../data/urduSupport';
import {
  AssessmentAttempt,
  ClassroomState,
  StudentRecord,
  TeacherSupportLanguage,
} from '../../utils/classroomStore';
import { AudioSpeed } from '../../utils/phonicsAudio';
import { AppSection } from '../DashboardView';
import { StudentAssessmentPanel } from './StudentAssessmentPanel';
import { StudentManagementPanel } from './StudentManagementPanel';
import { StudentReportPanel } from './StudentReportPanel';
import { TeacherAudioControlPanel } from './TeacherAudioControlPanel';
import { TeacherDashboardPanel } from './TeacherDashboardPanel';

export type TeacherHubTab = 'dashboard' | 'students' | 'assessments' | 'reports' | 'audio' | 'urdu';

interface TeacherHubViewProps {
  classroom: ClassroomState;
  audioSpeed: AudioSpeed;
  accent: EnglishAccent;
  globalLessonsCompleted: number;
  globalStagesCompleted: number;
  initialTab?: TeacherHubTab;
  onAudioSpeedChange: (speed: AudioSpeed) => void;
  onAccentChange: (accent: EnglishAccent) => void;
  onAddClass: (name: string, gradeLabel: string) => void;
  onDeleteClass: (classId: string) => void;
  onAddStudent: (name: string, classId: string, notes?: string) => void;
  onUpdateStudent: (
    studentId: string,
    updates: Partial<Pick<StudentRecord, 'name' | 'classId' | 'notes'>>
  ) => void;
  onDeleteStudent: (studentId: string) => void;
  onSetActiveStudent: (studentId: string | null) => void;
  onSaveAttempt: (attempt: Omit<AssessmentAttempt, 'id' | 'date'>) => void;
  onSetSupportLanguage: (lang: TeacherSupportLanguage) => void;
  onExportBackup: () => void;
  onImportBackup: (parsed: ClassroomState) => void;
  onLoadSampleClass: () => void;
  onClearAllClassroom: () => void;
  onNavigateApp: (section: AppSection, stage?: number) => void;
  onLaunchPresentationMode: () => void;
}

export const TeacherHubView: React.FC<TeacherHubViewProps> = ({
  classroom,
  audioSpeed,
  accent,
  globalLessonsCompleted,
  globalStagesCompleted,
  initialTab = 'dashboard',
  onAudioSpeedChange,
  onAccentChange,
  onAddClass,
  onDeleteClass,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onSetActiveStudent,
  onSaveAttempt,
  onSetSupportLanguage,
  onExportBackup,
  onImportBackup,
  onLoadSampleClass,
  onClearAllClassroom,
  onNavigateApp,
  onLaunchPresentationMode,
}) => {
  const [activeTab, setActiveTab] = useState<TeacherHubTab>(initialTab);
  const [focusedStudentId, setFocusedStudentId] = useState<string | null>(
    classroom.activeStudentId ?? classroom.students[0]?.id ?? null
  );

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const openReportFor = (studentId: string) => {
    setFocusedStudentId(studentId);
    setActiveTab('reports');
  };

  const openAssessmentFor = (studentId: string) => {
    setFocusedStudentId(studentId);
    setActiveTab('assessments');
  };

  return (
    <div className="space-y-8">
      {/* Header (Professional Educator Aesthetic) */}
      <div className="bg-white rounded-3xl border border-[#CBD5E1] p-6 sm:p-7 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#3979E8]">
            Winkey Words Teacher Classroom Hub · Local &amp; Offline Ready
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
            Teacher Dashboard, Assessments &amp; Reports
          </h1>
          <p className="text-sm sm:text-base text-[#475569] mt-1 max-w-2xl">
            Manage classes and students without accounts, run 10-domain phonics checks, review individual progress reports, and switch on Urdu teaching explanations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateApp('teacher-resources')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#F1F5F9] text-sm font-bold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#3979E8]" aria-hidden="true" />
            <span>Printable A4 &amp; Offline Packs</span>
          </button>

          <button
            type="button"
            onClick={onLaunchPresentationMode}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#3979E8] hover:bg-[#2557B8] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Presentation className="w-4 h-4" aria-hidden="true" />
            <span>Presentation Mode</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div
        className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border border-[#CBD5E1] shadow-2xs print:hidden"
        role="tablist"
        aria-label="Teacher Classroom Management Sections"
      >
        {[
          { id: 'dashboard' as const, label: 'Teacher Dashboard', icon: <BarChart3 className="w-4 h-4" aria-hidden="true" /> },
          { id: 'students' as const, label: `Students & Classes (${classroom.students.length})`, icon: <Users className="w-4 h-4" aria-hidden="true" /> },
          { id: 'assessments' as const, label: 'Phonics Assessments', icon: <ClipboardCheck className="w-4 h-4" aria-hidden="true" /> },
          { id: 'reports' as const, label: 'Progress Reports', icon: <FileBarChart2 className="w-4 h-4" aria-hidden="true" /> },
          { id: 'audio' as const, label: 'Audio Studio & QA (44 Sounds)', icon: <Volume2 className="w-4 h-4" aria-hidden="true" /> },
          { id: 'urdu' as const, label: 'Urdu Teacher Support (اردو)', icon: <Languages className="w-4 h-4" aria-hidden="true" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#0F172A] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Active Tab Content */}
      {activeTab === 'dashboard' && (
        <TeacherDashboardPanel
          classroom={classroom}
          globalLessonsCompleted={globalLessonsCompleted}
          globalStagesCompleted={globalStagesCompleted}
          onSelectStudentReport={openReportFor}
          onStartAssessmentForStudent={openAssessmentFor}
          onGoToStudentsTab={() => setActiveTab('students')}
          onLoadSampleClass={onLoadSampleClass}
        />
      )}

      {activeTab === 'students' && (
        <StudentManagementPanel
          classroom={classroom}
          onAddClass={onAddClass}
          onDeleteClass={onDeleteClass}
          onAddStudent={onAddStudent}
          onUpdateStudent={onUpdateStudent}
          onDeleteStudent={onDeleteStudent}
          onSetActiveStudent={onSetActiveStudent}
          onOpenAssessment={openAssessmentFor}
          onOpenReport={openReportFor}
          onExportBackup={onExportBackup}
          onImportBackup={onImportBackup}
          onLoadSampleClass={onLoadSampleClass}
          onClearAllClassroom={onClearAllClassroom}
        />
      )}

      {activeTab === 'assessments' && (
        <StudentAssessmentPanel
          students={classroom.students}
          selectedStudentId={focusedStudentId}
          onSelectStudentId={(id) => setFocusedStudentId(id)}
          audioSpeed={audioSpeed}
          onSaveAttempt={onSaveAttempt}
          onOpenReport={openReportFor}
          onGoToStudents={() => setActiveTab('students')}
        />
      )}

      {activeTab === 'reports' && (
        <StudentReportPanel
          classroom={classroom}
          selectedStudentId={focusedStudentId}
          onSelectStudentId={(id) => setFocusedStudentId(id)}
          onNavigateApp={onNavigateApp}
          onOpenAssessment={openAssessmentFor}
          onGoToStudents={() => setActiveTab('students')}
        />
      )}

      {activeTab === 'audio' && (
        <TeacherAudioControlPanel
          audioSpeed={audioSpeed}
          accent={accent}
          onAudioSpeedChange={onAudioSpeedChange}
          onAccentChange={onAccentChange}
        />
      )}

      {activeTab === 'urdu' && (
        <div className="space-y-6">
          <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-[#0F172A]">
                Multilingual Teacher Support (English Primary + Urdu Explanations)
              </h2>
              <p className="text-sm text-[#475569] max-w-2xl">
                English letters, phonemes, and example words always remain unchanged. Turn on Urdu teacher notes to display bilingual explanations beside tricky concepts inside Lessons and Teacher Mode.
              </p>
            </div>

            <div
              className="inline-flex p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] self-start"
              role="group"
              aria-label="Teacher explanation language"
            >
              <button
                type="button"
                onClick={() => onSetSupportLanguage('en')}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-bold cursor-pointer ${
                  classroom.supportLanguage === 'en'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#475569]'
                }`}
              >
                English Only
              </button>
              <button
                type="button"
                onClick={() => onSetSupportLanguage('ur')}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-bold cursor-pointer ${
                  classroom.supportLanguage === 'ur'
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-[#475569]'
                }`}
              >
                English + اردو (Urdu)
              </button>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {BILINGUAL_CONCEPT_CARDS.map((card) => (
              <div
                key={card.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-3"
              >
                <h3 className="text-lg font-bold text-[#0F172A]">{card.topic}</h3>
                <p className="text-sm text-[#334155] leading-relaxed">{card.englishTip}</p>
                <div
                  dir="rtl"
                  lang="ur"
                  className="urdu-text rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] p-4 text-base text-[#3B0764] leading-loose text-right"
                >
                  {card.translations.ur}
                </div>
              </div>
            ))}
          </section>

          <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-4">
            <h3 className="text-xl font-bold text-[#0F172A]">
              Quick Classroom Reminders (English &amp; Urdu)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(TEACHER_UI_BILINGUAL).map(([key, val]) => (
                <div key={key} className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2">
                  <p className="text-sm font-semibold text-[#0F172A]">{val.en}</p>
                  <p dir="rtl" lang="ur" className="urdu-text text-sm text-[#4C1D95] text-right leading-relaxed">
                    {val.ur}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
