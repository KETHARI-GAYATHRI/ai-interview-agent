import React, { useState } from 'react';
import { User, Briefcase, Award, Code, Hash, ArrowRight, Loader2, Plus, X, Sparkles, Check } from 'lucide-react';
import { InterviewSetup } from '../types';

interface SetupProps {
  initialData?: Partial<InterviewSetup>;
  onStartInterview: (setup: InterviewSetup) => void;
  isLoading: boolean;
}

const COMMON_ROLES = [
  'Junior Software Engineer',
  'Backend Developer',
  'Full Stack Engineer',
  'Frontend Engineer',
  'AI / ML Engineer',
  'Data Engineer',
];

const EXPERIENCE_LEVELS = [
  'Fresher',
  '1-2 Years (Junior)',
  '3-5 Years (Mid-Level)',
  '5+ Years (Senior)',
];

const POPULAR_SKILLS = [
  'Java',
  'Python',
  'SQL',
  'REST API',
  'React',
  'AI',
  'JavaScript',
  'OOP',
  'DSA',
  'DBMS',
  'FastAPI',
  'Spring Boot',
  'Docker',
  'System Design',
];

export const Setup: React.FC<SetupProps> = ({ initialData, onStartInterview, isLoading }) => {
  const [candidateName, setCandidateName] = useState(initialData?.candidateName || '');
  const [role, setRole] = useState(initialData?.role || 'Junior Software Engineer');
  const [customRole, setCustomRole] = useState('');
  const [experience, setExperience] = useState(initialData?.experience || 'Fresher');
  const [skills, setSkills] = useState<string[]>(
    initialData?.skills || ['Java', 'Python', 'SQL', 'REST API', 'React', 'AI']
  );
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [totalQuestions, setTotalQuestions] = useState<number>(initialData?.totalQuestions || 5);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const toggleSkill = (skill: string) => {
    if (skills.includes(skill)) {
      if (skills.length > 1) {
        setSkills(skills.filter((s) => s !== skill));
      }
    } else {
      setSkills([...skills, skill]);
    }
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customSkillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setCustomSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    if (skills.length > 1) {
      setSkills(skills.filter((s) => s !== skillToRemove));
    }
  };

  const handleFillGayathriPreset = () => {
    setCandidateName('Gayathri');
    setRole('Junior Software Engineer');
    setExperience('Fresher');
    setSkills(['Java', 'Python', 'SQL', 'REST API', 'React', 'AI']);
    setTotalQuestions(5);
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!candidateName.trim()) {
      newErrors.candidateName = 'Please enter candidate name';
    }

    const finalRole = role === 'Other' ? customRole.trim() : role;
    if (!finalRole) {
      newErrors.role = 'Please select or specify a target job role';
    }

    if (skills.length === 0) {
      newErrors.skills = 'Please select at least one technical skill';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onStartInterview({
      candidateName: candidateName.trim(),
      role: finalRole,
      experience,
      skills,
      totalQuestions,
    });
  };

  return (
    <div id="interview-setup-page" className="mx-auto max-w-2xl py-6 sm:py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Interview Setup</h2>
            <p className="mt-1 text-xs text-slate-500">
              Configure candidate profile and customize the interview parameters
            </p>
          </div>

          <button
            type="button"
            onClick={handleFillGayathriPreset}
            className="flex items-center space-x-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
            title="Load demonstration preset"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Load Demo Preset</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* 1. Candidate Name */}
          <div className="space-y-1.5">
            <label htmlFor="candidate-name" className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <User className="h-4 w-4 text-slate-500" />
              <span>Candidate Name <span className="text-red-500">*</span></span>
            </label>
            <input
              id="candidate-name"
              type="text"
              required
              value={candidateName}
              onChange={(e) => {
                setCandidateName(e.target.value);
                if (errors.candidateName) setErrors({ ...errors, candidateName: '' });
              }}
              placeholder="e.g. Gayathri"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.candidateName && (
              <p className="text-xs font-medium text-red-600">{errors.candidateName}</p>
            )}
          </div>

          {/* 2. Target Job Role */}
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Briefcase className="h-4 w-4 text-slate-500" />
              <span>Target Job Role <span className="text-red-500">*</span></span>
            </label>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {COMMON_ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-xl border p-2.5 text-left text-xs font-medium transition ${
                    role === r
                      ? 'border-indigo-600 bg-indigo-50/80 text-indigo-900 font-semibold'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {r}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setRole('Other')}
                className={`rounded-xl border p-2.5 text-left text-xs font-medium transition ${
                  role === 'Other'
                    ? 'border-indigo-600 bg-indigo-50/80 text-indigo-900 font-semibold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Other / Custom
              </button>
            </div>

            {role === 'Other' && (
              <input
                type="text"
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                placeholder="Enter custom role (e.g. Cloud Security Architect)"
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            )}
            {errors.role && <p className="text-xs font-medium text-red-600">{errors.role}</p>}
          </div>

          {/* 3. Experience Level */}
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Award className="h-4 w-4 text-slate-500" />
              <span>Experience Level</span>
            </label>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {EXPERIENCE_LEVELS.map((exp) => (
                <button
                  key={exp}
                  type="button"
                  onClick={() => setExperience(exp)}
                  className={`rounded-xl border p-2.5 text-center text-xs font-medium transition ${
                    experience === exp
                      ? 'border-indigo-600 bg-indigo-50/80 text-indigo-900 font-semibold'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {exp}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Technical Skills */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                <Code className="h-4 w-4 text-slate-500" />
                <span>Technical Skills <span className="text-red-500">*</span></span>
              </label>
              <span className="text-xs text-slate-400">{skills.length} selected</span>
            </div>

            {/* Selected Skills Chips */}
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 min-h-[48px]">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center space-x-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm border border-slate-200"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-slate-400 hover:text-red-600"
                    title={`Remove ${skill}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            {/* Popular Skills Toggles */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-slate-500">Add from popular skills:</span>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_SKILLS.map((skill) => {
                  const isSelected = skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`inline-flex items-center space-x-1 rounded-md px-2.5 py-1 text-xs transition ${
                        isSelected
                          ? 'bg-indigo-600 text-white font-medium shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                      <span>{skill}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Skill Input */}
            <div className="flex space-x-2 pt-1">
              <input
                type="text"
                value={customSkillInput}
                onChange={(e) => setCustomSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomSkill(e);
                  }
                }}
                placeholder="Add custom skill (e.g. GraphQL, Redis)..."
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="button"
                onClick={handleAddCustomSkill}
                className="flex items-center space-x-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
            {errors.skills && <p className="text-xs font-medium text-red-600">{errors.skills}</p>}
          </div>

          {/* 5. Number of Questions */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-700">
              <label htmlFor="question-count-select" className="flex items-center space-x-2">
                <Hash className="h-4 w-4 text-slate-500" />
                <span>Number of Questions</span>
              </label>
              <span className="font-mono text-indigo-600">{totalQuestions} Questions</span>
            </div>

            <div className="flex items-center space-x-3">
              <select
                id="question-count-select"
                value={totalQuestions}
                onChange={(e) => setTotalQuestions(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value={3}>3 Questions (Quick Demo - 3 mins)</option>
                <option value={5}>5 Questions (Standard Technical MVP - Recommended)</option>
                <option value={7}>7 Questions (Comprehensive Assessment)</option>
                <option value={10}>10 Questions (Full Engineering Loop)</option>
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-100">
            <button
              id="setup-start-interview-btn"
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Initializing Adaptive Interviewer...</span>
                </>
              ) : (
                <>
                  <span>Start Interview</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
