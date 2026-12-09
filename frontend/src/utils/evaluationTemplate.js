import { format } from 'date-fns';

export const PROJECT_CRITERIA = [
  { key: 'project_quality', label: 'Quality of Work', weight: 20 },
  { key: 'project_timeliness', label: 'Timeliness / Meeting Deadlines', weight: 10 },
  { key: 'project_problem_solving', label: 'Problem Solving & Creativity', weight: 10 },
  { key: 'project_initiative', label: 'Initiative & Proactivity', weight: 10 },
  { key: 'project_accuracy', label: 'Accuracy & Attention to Detail', weight: 5 },
  { key: 'project_documentation', label: 'Documentation', weight: 5 },
];

export const PERFORMANCE_CRITERIA = [
  { key: 'performance_punctuality', label: 'Work Discipline & Punctuality', weight: 10 },
  { key: 'performance_attendance', label: 'Attendance & Reliability', weight: 10 },
  { key: 'performance_teamwork', label: 'Teamwork & Collaboration', weight: 5 },
  { key: 'performance_learning', label: 'Learning & Adaptability', weight: 5 },
  { key: 'performance_initiative', label: 'Initiative & Motivation', weight: 5 },
  { key: 'performance_communication', label: 'Communication Skills', weight: 5 },
];

export function getRatingAndLetter(score) {
  const rounded = Math.round(score);
  if (rounded >= 96) return { rating: 'Outstanding', letter: 'A+', interpretation: 'Exceptional performance in both project and duties' };
  if (rounded >= 91) return { rating: 'Very Satisfactory', letter: 'A', interpretation: 'Exceeds expectations' };
  if (rounded >= 86) return { rating: 'Satisfactory', letter: 'B+', interpretation: 'Meets expectations with good performance' };
  if (rounded >= 81) return { rating: 'Fair', letter: 'B', interpretation: 'Acceptable but needs improvement' };
  if (rounded >= 75) return { rating: 'Needs Improvement', letter: 'C', interpretation: 'Minimum passing performance' };
  return { rating: 'Poor', letter: 'F', interpretation: 'Failed / Unsatisfactory' };
}

export function parseEvaluationDetails(ev) {
  if (!ev) return null;
  try {
    return JSON.parse(ev.comments);
  } catch {
    return {
      project_scores: {
        project_quality: ev.work_quality || 80,
        project_timeliness: ev.punctuality || 80,
        project_problem_solving: ev.initiative || 80,
        project_initiative: ev.initiative || 80,
        project_accuracy: ev.work_quality || 80,
        project_documentation: ev.work_quality || 80,
      },
      performance_scores: {
        performance_punctuality: ev.punctuality || 80,
        performance_attendance: ev.punctuality || 80,
        performance_teamwork: ev.teamwork || 80,
        performance_learning: ev.teamwork || 80,
        performance_initiative: ev.initiative || 80,
        performance_communication: ev.communication || 80,
      },
      project_comments: ev.comments || '',
      performance_comments: '',
      is_visible: true,
    };
  }
}

export function formatOjtDate(value, dateFormat = 'MM/dd/yyyy', fallback = '—') {
  if (!value) return fallback;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return format(parsed, dateFormat);
}

export function formatOjtPeriod(intern, dateFormat = 'MM/dd/yyyy', fallback = '—') {
  if (!intern?.start_date && !intern?.end_date) return fallback;
  const start = formatOjtDate(intern?.start_date, dateFormat, fallback);
  const end = formatOjtDate(intern?.end_date, dateFormat, fallback);
  return `${start} to ${end}`;
}

export function filterSelectableInterns(interns = [], search = '', includeArchived = false) {
  const needle = String(search || '').trim().toLowerCase();
  return interns
    .filter(intern => includeArchived || intern?.status !== 'archived')
    .filter(intern => {
      if (!needle) return true;
      return [intern?.full_name, intern?.course, intern?.division_name]
        .some(value => String(value || '').toLowerCase().includes(needle));
    })
    .sort((a, b) => String(a?.full_name || '').localeCompare(String(b?.full_name || '')));
}
