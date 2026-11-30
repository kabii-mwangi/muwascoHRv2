import TierWorkplanPage from './TierWorkplanPage';

/**
 * Section Head workplan: manage activities assigned to the section and KPIs
 * for the section team. Management-provided activities are available as
 * sources in the add/edit form; assignment to a subsection is optional.
 *
 * The "Add Section Workplan" flow (POST /workplans with a parent_objective_id)
 * inherits the parent's performance contract — section heads never re-pick a
 * contract. Same-level nesting under a section-level source is permitted
 * (relaxed level validation) because it models a work breakdown, not a
 * structural cascade. Existing subsection assignments can be moved back to
 * section level from Edit.
 */
export default function SectionHeadWorkplan() {
  return (
    <TierWorkplanPage
      view="section"
      title="Section Head Workplan"
      description="Manage activities assigned to your section and KPIs for your section team."
      showSubsection
    />
  );
}
