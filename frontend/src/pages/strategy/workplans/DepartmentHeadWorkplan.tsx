import TierWorkplanPage from './TierWorkplanPage';

/**
 * Department Head workplan: transforms the department's performance-contract
 * commitments into operational activities (Contract → Department Activity).
 */
export default function DepartmentHeadWorkplan() {
  return (
    <TierWorkplanPage
      view="department"
      title="Department Head Workplan"
      description="Plan department activities, view KPIs assigned to section-head reports, and assign activities to sections."
      showSection
      showCommitmentsPanel
    />
  );
}
