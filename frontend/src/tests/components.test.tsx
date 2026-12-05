import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import GradeBadge from '../components/GradeBadge';
import BatteryBar from '../components/BatteryBar';

describe('GradeBadge', () => {
  it('renders grade A', () => {
    render(<GradeBadge grade="A" />);
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('shows label when requested', () => {
    render(<GradeBadge grade="B" showLabel />);
    expect(screen.getByText(/Light wear/)).toBeInTheDocument();
  });
});

describe('BatteryBar', () => {
  it('renders battery percentage', () => {
    render(<BatteryBar percentage={80} />);
    expect(screen.getByText('80%')).toBeInTheDocument();
  });

  it('renders nothing for null battery', () => {
    const { container } = render(<BatteryBar percentage={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('hides number when showNumber is false', () => {
    render(<BatteryBar percentage={80} showNumber={false} />);
    expect(screen.queryByText('80%')).not.toBeInTheDocument();
  });
});
