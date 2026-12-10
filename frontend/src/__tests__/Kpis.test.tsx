import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import Kpis from '../pages/strategy/Kpis';

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

vi.mock('../api/services/kpiService', () => ({
  kpiService: {
    list: mocks.list,
    create: mocks.create,
    update: mocks.update,
    remove: mocks.remove,
  },
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 5 } }),
}));

vi.mock('../components/strategy/StrategyTabs', () => ({
  default: () => null,
}));

describe('Kpis', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.list.mockResolvedValue({
      data: {
        objectives: [],
        can_manage: true,
        employees: [
          {
            id: 21,
            employee_id: 'EMP-21',
            first_name: 'Subsection',
            last_name: 'Staff',
            email: 'staff@example.test',
            employee_type: 'officer',
            position: null,
            designation: null,
            department_id: 4,
            section_id: 3,
            subsection_id: 9,
            department_name: 'Operations',
            section_name: 'Meter Reading',
            subsection_name: 'North',
          },
          {
            id: 22,
            employee_id: 'EMP-22',
            first_name: 'Other',
            last_name: 'Subsection',
            email: 'other@example.test',
            employee_type: 'officer',
            position: null,
            designation: null,
            department_id: 4,
            section_id: 3,
            subsection_id: 10,
            department_name: 'Operations',
            section_name: 'Meter Reading',
            subsection_name: 'South',
          },
        ],
        activities: [
          {
            id: 81,
            objective: 'Read meters on schedule',
            section_id: 3,
            subsection_id: 9,
            cycle_ids: null,
            parent_objective_id: 60,
            contract_name: null,
            department_id: 4,
            department_name: 'Operations',
            section_name: 'Meter Reading',
            subsection_name: 'North',
            parent_objective: 'Timely Meter reading',
          },
        ],
        linked_activities: [],
        cycles: [],
        roles: [],
        scope: {
          role: 'sub_section_head',
          department: 4,
          section: 3,
          subsection: 9,
        },
      },
    });
  });

  it('shows employees in the selected subsection activity', async () => {
    render(<Kpis />);

    await screen.findByRole('heading', { name: 'Key Performance Indicators' });
    fireEvent.click(screen.getByRole('button', { name: 'Add KPI' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Read meters on schedule/ }));

    expect(await screen.findByText('Subsection Staff')).toBeInTheDocument();
    expect(screen.queryByText('Other Subsection')).not.toBeInTheDocument();
    expect(
      screen.getByText('Eligible employees are limited to staff assigned to your subsection.'),
    ).toBeInTheDocument();
  });
});
