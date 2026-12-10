import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import TierAddWorkplanModal from '../pages/strategy/workplans/TierAddWorkplanModal';
import type { WorkplanObjective } from '../api/services/workplanService';

const mocks = vi.hoisted(() => ({
  listCycles: vi.fn(),
  update: vi.fn(),
  create: vi.fn(),
}));

vi.mock('../api/services/workplanService', () => ({
  workplanService: {
    update: mocks.update,
    create: mocks.create,
  },
}));

vi.mock('../api/services/appraisalCycleService', () => ({
  appraisalCycleService: { list: mocks.listCycles },
  cycleLabel: (cycle: { year_name: string }) => cycle.year_name,
}));

describe('TierAddWorkplanModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listCycles.mockResolvedValue({ data: { cycles: [] } });
  });

  it('preselects the management activity itself when editing a source with no parent', async () => {
    const record = {
      id: 42,
      objective: 'Reduce outstanding debts',
      parent_objective_id: null,
      subsection_id: null,
      planned_end_date: null,
      cycle_ids: null,
    } as WorkplanObjective;

    render(
      <TierAddWorkplanModal
        isOpen
        kind="section"
        sources={[{ id: 42, objective: 'Reduce outstanding debts' }]}
        subsections={[]}
        sectionId={3}
        cycles={[]}
        record={record}
        onClose={vi.fn()}
        onSaved={vi.fn()}
        onError={vi.fn()}
      />,
    );

    const source = screen.getAllByRole('combobox')[0];
    expect(source).toHaveValue('42');
    expect(source).toBeDisabled();
  });
});
