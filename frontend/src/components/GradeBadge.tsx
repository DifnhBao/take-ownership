import type { Grade } from '../api';
import { GRADE_LABELS } from '../utils';
import './GradeBadge.css';

interface Props {
  grade: Grade;
  showLabel?: boolean;
}

export default function GradeBadge({ grade, showLabel = false }: Props) {
  return (
    <span className={`grade-badge grade-${grade.toLowerCase()} mono`}>
      {grade}
      {showLabel && <span className="grade-label"> - {GRADE_LABELS[grade]}</span>}
    </span>
  );
}
