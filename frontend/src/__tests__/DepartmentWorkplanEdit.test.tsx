import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import WorkplanActivityFormModal from '../pages/strategy/workplans/WorkplanActivityFormModal';
import WorkplanActivityTable from '../pages/strategy/workplans/WorkplanActivityTable';
import type { WorkplanObjective } from '../api/services/workplanService';

const mocks = vi.hoisted(() => ({
  listCycles: vi.fn(),
  update: vi.fn(),
}));

vi.mock('../api/services/workplanService', () => ({
  workplanService: { update: mocks.update },
}));

vi.mock('../api/services/appraisalCycleService', () => ({
  appraisalCycleService: { list: mocks.listCycles },
  cycleLabel: (cycle: { year_name: string }) => cycle.year_name,
}));

describe('Department Head workplan', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listCycles.mockResolvedValue({ data: { cycles: [] } });
    mocks.update.mockResolvedValue({ success: true });
  });

  it('lets an activity be kept at department level without clearing hidden edit fields', async () => {
    const record = {
      id: 12,
      objective: 'Reduce outstanding debts',
      performance_contract_id: 5,
      goal_id: 3,
      strategic_target_id: null,
      section_id: 4,
      subsection_id: null,
      planned_start_date: '2026-01-01',
      planned_end_date: '2026-06-30',
      budget_amount: 2500,
      resource_notes: 'Keep existing note',
      cycle_ids: '8',
      is_integrated: 0,
    } as WorkplanObjective;

    render(
      <WorkplanActivityFormModal
        isOpen
        mode="edit"
        record={record}
        refs={{
          contracts: [
            {
              id: 5,
              name: 'Department Contract',
              goal_id: 3,
              target_id: null,
              department_id: 2,
            },
          ],
          goals: [],
          targets: [],
        }}
        sections={[{ id: 4, name: 'Revenue' }]}
        subsections={[]}
        employees={[]}
        allowContractless={false}
        showSection
        showSubsection={false}
        showIntegratedFlag={false}
        departmentEditMode
        departmentId={2}
        cycles={[]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
        onError={vi.fn()}
      />,
    );

    expect(screen.getByText('Source Activity (added by management) *')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Reduce outstanding debts' })).toHaveValue('12');
    expect(screen.getByText('Activity #1')).toBeInTheDocument();
    expect(screen.getByText('— Keep at department level —')).toBeInTheDocument();
    expect(screen.getByText('Appraisal Cycle(s) / Quarters *')).toBeInTheDocument();
    expect(screen.queryByText('Source Performance Contract *')).not.toBeInTheDocument();
    expect(screen.queryByText('Start Date')).not.toBeInTheDocument();
    expect(screen.queryByText('Budget (KES)')).not.toBeInTheDocument();
    expect(screen.queryByText('Resource Notes')).not.toBeInTheDocument();

    fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(mocks.update).toHaveBeenCalledWith(12, {
        objective: 'Reduce outstanding debts',
        planned_end_date: '2026-06-30',
        section_id: null,
        cycle_ids: '8',
      });
    });
  });

  it('omits the cascade-down action from the Department Head table', () => {
    const row = {
      id: 1,
      performance_contract_id: null,
      objective: 'Reduce outstanding debts',
      kpi: '',
      measure_unit: '',
      level: 'department',
      goal_id: null,
      strategic_target_id: null,
      responsible_officer_id: null,
      progress_percent: 0,
      status: 'not_started',
      evidence_path: null,
      budget_amount: 0,
      resource_notes: null,
      planned_start_date: null,
      planned_end_date: null,
      actual_completion_date: null,
      dependencies: null,
      is_integrated: 0,
      created_by: null,
      cycle_ids: null,
      contract_name: null,
      department_name: null,
      section_name: null,
      subsection_name: null,
      goal_name: null,
      target_name: null,
      parent_objective_id: null,
      section_id: null,
      subsection_id: null,
      children_count: 0,
      linked_kpis: [],
      Y1: null,
      Y2: null,
      Y3: null,
      Y4: null,
      Y5: null,
    } as WorkplanObjective;

    render(
      <WorkplanActivityTable
        rows={[row]}
        canManage
        view="department"
        onCascade={vi.fn()}
        onTrace={vi.fn()}
        onHistory={vi.fn()}
      />,
    );

    expect(screen.queryByTitle('Cascade downward')).not.toBeInTheDocument();
  });
});
