import './BatteryBar.css';

interface Props {
  percentage: number | null;
  showNumber?: boolean;
}

export default function BatteryBar({ percentage, showNumber = true }: Props) {
  if (percentage === null) return null;

  const level = 
    percentage >= 80 ? 'high' : 
    percentage >= 50 ? 'medium' : 
    'low';

  return (
    <div className="battery-container">
      <div className="battery-bar">
        <div 
          className={`battery-fill battery-${level}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showNumber && <span className="battery-number mono">{percentage}%</span>}
    </div>
  );
}
