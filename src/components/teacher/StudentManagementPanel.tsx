import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  FileBarChart2,
  FolderPlus,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  buildStudentReport,
  ClassroomGroup,
  ClassroomState,
  StudentRecord,
} from '../../utils/classroomStore';

interface StudentManagementPanelProps {
  classroom: ClassroomState;
  onAddClass: (name: string, gradeLabel: string) => void;
  onDeleteClass: (classId: string) => void;
  onAddStudent: (name: string, classId: string, notes?: string) => void;
  onUpdateStudent: (studentId: string, updates: Partial<Pick<StudentRecord, 'name' | 'classId' | 'notes'>>) => void;
  onDeleteStudent: (studentId: string) => void;
  onSetActiveStudent: (studentId: string | null) => void;
  onOpenAssessment: (studentId: string) => void;
  onOpenReport: (studentId: string) => void;
  onExportBackup: () => void;
  onImportBackup: (parsed: ClassroomState) => void;
  onLoadSampleClass: () => void;
  onClearAllClassroom: () => void;
}

export const StudentManagementPanel: React.FC<StudentManagementPanelProps> = ({
  classroom,
  onAddClass,
  onDeleteClass,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onSetActiveStudent,
  onOpenAssessment,
  onOpenReport,
  onExportBackup,
  onImportBackup,
  onLoadSampleClass,
  onClearAllClassroom,
}) => {
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('Class 1 · Foundations');
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentClassId, setNewStudentClassId] = useState(
    classroom.classes[0]?.id ?? 'class-1a'
  );
  const [newStudentNotes, setNewStudentNotes] = useState('');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editClassId, setEditClassId] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const [confirmDeleteStudentId, setConfirmDeleteStudentId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newClassName.trim();
    if (!trimmed) return;
    onAddClass(trimmed, newClassGrade);
    setNewClassName('');
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newStudentName.trim();
    if (!trimmed) return;
    const targetClassId =
      classroom.classes.some((c) => c.id === newStudentClassId)
        ? newStudentClassId
        : classroom.classes[0]?.id ?? 'class-1a';
    onAddStudent(trimmed, targetClassId, newStudentNotes.trim() || undefined);
    setNewStudentName('');
    setNewStudentNotes('');
  };

  const startEdit = (student: StudentRecord) => {
    setEditingId(student.id);
    setEditName(student.name);
    setEditClassId(student.classId);
    setEditNotes(student.notes ?? '');
  };

  const saveEdit = (studentId: string) => {
    const trimmed = editName.trim();
    if (!trimmed) return;
    onUpdateStudent(studentId, {
      name: trimmed,
      classId: editClassId,
      notes: editNotes.trim() || undefined,
    });
    setEditingId(null);
  };

  const handleBackupFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ClassroomState;
        if (
          parsed &&
          Array.isArray(parsed.classes) &&
          Array.isArray(parsed.students) &&
          Array.isArray(parsed.assessments)
        ) {
          onImportBackup(parsed);
          setImportStatus(`Restored ${parsed.students.length} student records safely.`);
        } else {
          setImportStatus('Invalid backup file format. Please choose a Winkey Words JSON backup.');
        }
      } catch {
        setImportStatus('Could not read that file. Make sure it is a valid Winkey Words JSON backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filteredStudents = classroom.students.filter((stu) => {
    const matchesClass = classFilter === 'all' || stu.classId === classFilter;
    const matchesName = stu.name.toLowerCase().includes(searchTerm.trim().toLowerCase());
    return matchesClass && matchesName;
  });

  const getClassName = (clsId: string): string =>
    classroom.classes.find((c: ClassroomGroup) => c.id === clsId)?.name ?? 'Unassigned';

  return (
    <div className="space-y-8">
      {/* Add Student & Add Class Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleCreateStudent}
          className="lg:col-span-7 bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#0F172A]">Add Student Record</h2>
          </div>
          <p className="text-xs sm:text-sm text-[#475569]">
            Only enter a first name or classroom nickname and class. No student email addresses, accounts, or private details are collected.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="new-student-name" className="block text-xs font-bold text-[#334155] mb-1">
                Student Name / Nickname
              </label>
              <input
                id="new-student-name"
                type="text"
                required
                maxLength={40}
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="e.g. Ayesha"
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-2 focus:outline-[#0D9488]"
              />
            </div>

            <div>
              <label htmlFor="new-student-class" className="block text-xs font-bold text-[#334155] mb-1">
                Assign to Class
              </label>
              <select
                id="new-student-class"
                value={newStudentClassId}
                onChange={(e) => setNewStudentClassId(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-2 focus:outline-[#0D9488]"
              >
                {classroom.classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} ({cls.gradeLabel})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <div className="flex-1">
              <label htmlFor="new-student-note" className="block text-xs font-bold text-[#334155] mb-1">
                Optional Learning Note
              </label>
              <input
                id="new-student-note"
                type="text"
                maxLength={100}
                value={newStudentNotes}
                onChange={(e) => setNewStudentNotes(e.target.value)}
                placeholder="e.g. Front-row seating, practises /f/ and /v/"
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-2 focus:outline-[#0D9488]"
              />
            </div>

            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-bold cursor-pointer shrink-0"
            >
              Add Student
            </button>
          </div>
        </form>

        {/* Create Class */}
        <form
          onSubmit={handleCreateClass}
          className="lg:col-span-5 bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-4 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FolderPlus className="w-5 h-5 text-[#0369A1]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#0F172A]">Classes</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-class-name" className="block text-xs font-bold text-[#334155] mb-1">
                  Class Name
                </label>
                <input
                  id="new-class-name"
                  type="text"
                  required
                  maxLength={30}
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="e.g. Class 2A"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
                />
              </div>
              <div>
                <label htmlFor="new-class-grade" className="block text-xs font-bold text-[#334155] mb-1">
                  Grade Level
                </label>
                <select
                  id="new-class-grade"
                  value={newClassGrade}
                  onChange={(e) => setNewClassGrade(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
                >
                  <option value="Class 1 · Foundations">Class 1 · Foundations</option>
                  <option value="Class 2 · Intermediate">Class 2 · Intermediate</option>
                  <option value="Class 3 · Vowel Teams">Class 3 · Vowel Teams</option>
                  <option value="Class 4 · Morphology">Class 4 · Morphology</option>
                  <option value="Class 5 · Fluency">Class 5 · Fluency</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0369A1] hover:bg-[#075985] text-white text-sm font-bold cursor-pointer"
            >
              Create Class
            </button>
          </div>

          <div className="pt-3 border-t border-[#F1F5F9] space-y-2">
            <p className="text-xs font-bold text-[#64748B]">Current Classes</p>
            <div className="flex flex-wrap gap-2">
              {classroom.classes.map((cls) => {
                const count = classroom.students.filter((s) => s.classId === cls.id).length;
                return (
                  <div
                    key={cls.id}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A]"
                  >
                    <span>
                      {cls.name} ({count})
                    </span>
                    {classroom.classes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteClass(cls.id)}
                        aria-label={`Remove ${cls.name}`}
                        className="text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </form>
      </div>

      {/* Student Roster */}
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">
              Student Roster ({classroom.students.length})
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              Select an active pupil to track their live lessons &amp; games, or launch a phonics check or progress report.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search student name..."
              aria-label="Search student name"
              className="min-h-[40px] px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A]"
            />

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              aria-label="Filter by class"
              className="min-h-[40px] px-3 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
            >
              <option value="all">All Classes</option>
              {classroom.classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>

            {classroom.students.length === 0 && (
              <button
                type="button"
                onClick={onLoadSampleClass}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#F3E8FF] text-[#6D28D9] text-xs font-bold cursor-pointer"
              >
                Load Demo Students
              </button>
            )}
          </div>
        </div>

        {filteredStudents.length === 0 ? (
          <p className="text-sm text-[#64748B] py-6 text-center">
            {classroom.students.length === 0
              ? 'No students added yet. Use the form above to add your first student.'
              : 'No students match your current filter.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredStudents.map((stu) => {
              const report = buildStudentReport(stu, classroom.assessments);
              const isActive = classroom.activeStudentId === stu.id;
              const isEditing = editingId === stu.id;
              const confirmingDelete = confirmDeleteStudentId === stu.id;

              return (
                <div
                  key={stu.id}
                  className={`rounded-2xl border p-5 space-y-4 ${
                    isActive
                      ? 'border-[#0D9488] bg-[#F0FDFA]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        aria-label="Edit student name"
                        className="w-full min-h-[38px] px-3 rounded-xl border border-[#CBD5E1] bg-white text-sm font-bold"
                      />
                      <select
                        value={editClassId}
                        onChange={(e) => setEditClassId(e.target.value)}
                        aria-label="Edit student class"
                        className="w-full min-h-[38px] px-3 rounded-xl border border-[#CBD5E1] bg-white text-sm"
                      >
                        {classroom.classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="Optional teacher note"
                        aria-label="Edit student note"
                        className="w-full min-h-[38px] px-3 rounded-xl border border-[#CBD5E1] bg-white text-sm"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveEdit(stu.id)}
                          className="min-h-[36px] px-4 rounded-xl bg-[#0D9488] text-white text-xs font-bold cursor-pointer"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-[36px] px-3 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-[#0F172A]">{stu.name}</h3>
                            {isActive && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488]">
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Active Learner
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#475569] mt-0.5">
                            {getClassName(stu.classId)} · {report.overallReadingLevel} · {stu.starsEarned} Stars
                          </p>
                          {stu.notes && (
                            <p className="text-xs text-[#64748B] mt-1">{stu.notes}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(stu)}
                            aria-label={`Edit ${stu.name}`}
                            className="p-2 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-white cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteStudentId(stu.id)}
                            aria-label={`Delete ${stu.name}`}
                            className="p-2 rounded-lg text-[#475569] hover:text-[#DC2626] hover:bg-white cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {confirmingDelete ? (
                        <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#991B1B]">
                            Remove {stu.name} and their check history?
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteStudent(stu.id);
                                setConfirmDeleteStudentId(null);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteStudentId(null)}
                              className="px-3 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-semibold cursor-pointer"
                            >
                              Keep
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                          <button
                            type="button"
                            onClick={() => onSetActiveStudent(isActive ? null : stu.id)}
                            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                              isActive
                                ? 'bg-[#0D9488] text-white'
                                : 'bg-white border border-[#CBD5E1] text-[#0F172A] hover:border-[#0D9488]'
                            }`}
                          >
                            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isActive ? 'Active' : 'Select for Practice'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenAssessment(stu.id)}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F3E8FF] text-[#6D28D9] hover:bg-[#E9D5FF] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Assess</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenReport(stu.id)}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#E0F2FE] text-[#0369A1] hover:bg-[#BAE6FD] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <FileBarChart2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Progress Report</span>
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Data Safety, Backup & Export */}
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F766E]">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              <span>Privacy-First Classroom Data Safety</span>
            </div>
            <h2 className="text-xl font-bold text-[#0F172A]">
              Local Backup, Export &amp; Record Deletion
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] max-w-2xl">
              Records are stored only on this teacher&apos;s device with zero ads, zero third-party tracking, and zero public exposure. Connectivity changes never delete saved progress.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExportBackup}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export JSON Backup</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleBackupFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Restore Backup</span>
            </button>

            {!confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Delete All Records
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllClassroom();
                    setConfirmClearAll(false);
                  }}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                >
                  Confirm Delete All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {(importStatus || classroom.lastBackupAt) && (
          <p className="text-xs font-semibold text-[#0369A1]">
            {importStatus ??
              `Last backup downloaded: ${new Date(classroom.lastBackupAt!).toLocaleString()}`}
          </p>
        )}
      </section>
    </div>
  );
};
