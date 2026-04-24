import { expect, test, describe } from '@rstest/core';
import { render, screen, fireEvent } from '@testing-library/react';
import { BusinessHoursPicker } from '../src/components/channels/BusinessHoursPicker';


describe('BusinessHoursPicker', () => {
  const mockValue = {
    enabled: true,
    schedule: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' },
    ],
    outOfOfficeMessage: 'Closed now',
  };

  const mockOnChange = () => {}; // Simple placeholder for now

  test('renders the component with provided values', () => {
    render(
      <BusinessHoursPicker value={mockValue} onChange={mockOnChange} />
    );

    expect(screen.getByText('Ativar Horário Comercial')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Closed now')).toBeInTheDocument();
    expect(screen.getByText('Segunda-feira')).toBeInTheDocument();
  });

  test('toggles the enabled state', () => {
    let called = false;
    const handleChange = () => { called = true; };

    render(
      <BusinessHoursPicker value={mockValue} onChange={handleChange} />
    );

    const toggle = screen.getByRole('switch', { name: /ativar horário comercial/i });
    fireEvent.click(toggle);

    expect(called).toBe(true);
  });
});
