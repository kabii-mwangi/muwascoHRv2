<?php

declare(strict_types=1);

namespace Tests\Unit\Services;

use App\Services\Workplan\WorkplanService;
use PHPUnit\Framework\TestCase;
use ReflectionClass;

final class WorkplanServiceScopeTest extends TestCase
{
    public function testDepartmentHeadSeesDepartmentAndSectionLevels(): void
    {
        [$where, $params] = $this->service()->viewScope($this->scope([
            'is_dept_head' => true,
            'department_id' => 7,
        ]), 'department');

        self::assertSame(
            "c.department_id = ? AND COALESCE(NULLIF(w.level, ''), CASE WHEN w.subsection_id IS NOT NULL THEN 'subsection' WHEN w.section_id IS NOT NULL THEN 'section' ELSE 'department' END) IN ('department', 'section')",
            $where
        );
        self::assertSame([7], $params);
    }

    public function testHrManagerUsesDepartmentHeadScope(): void
    {
        [$where, $params] = $this->service()->viewScope($this->scope([
            'role' => 'hr_manager',
            'is_hr' => true,
            'department_id' => 7,
        ]), 'department');

        self::assertStringContainsString("IN ('department', 'section')", $where);
        self::assertStringNotContainsString('created_by', $where);
        self::assertSame([7], $params);
    }

    public function testSectionHeadSeesOnlyItsDepartmentAndSectionThroughSubsectionLevels(): void
    {
        [$where, $params] = $this->service()->viewScope($this->scope([
            'is_section_head' => true,
            'department_id' => 7,
            'section_id' => 12,
        ]), 'section');

        self::assertSame(
            "w.section_id = ? AND c.department_id = ? AND COALESCE(NULLIF(w.level, ''), CASE WHEN w.subsection_id IS NOT NULL THEN 'subsection' WHEN w.section_id IS NOT NULL THEN 'section' ELSE 'department' END) IN ('section', 'subsection')",
            $where
        );
        self::assertSame([12, 7], $params);
    }

    public function testSubsectionHeadSeesEveryActivityAssignedToItsSubsection(): void
    {
        [$where, $params] = $this->service()->viewScope($this->scope([
            'is_sub_section_head' => true,
            'department_id' => 7,
            'subsection_id' => 1,
        ]), 'subsection');

        self::assertSame('w.subsection_id = ?', $where);
        self::assertSame([1], $params);
    }

    public function testSubsectionHeadCannotRequestAnotherTierOrUseMissingUnitScope(): void
    {
        $service = $this->service();
        $scope = $this->scope([
            'is_sub_section_head' => true,
            'department_id' => 7,
            'subsection_id' => 1,
        ]);

        self::assertSame(['1=0', []], $service->viewScope($scope, 'section'));
        self::assertSame(['1=0', []], $service->viewScope(
            array_replace($scope, ['subsection_id' => null]),
            'subsection'
        ));
    }

    public function testSubsectionHeadSourcesComeFromItsParentSection(): void
    {
        [$where, $params] = $this->service()->sourceActivityScope($this->scope([
            'is_sub_section_head' => true,
            'department_id' => 7,
            'section_id' => 12,
            'subsection_id' => 1,
        ]), 'subsection');

        self::assertSame(
            'w.section_id = ? AND w.subsection_id IS NULL AND c.department_id = ?',
            $where
        );
        self::assertSame([12, 7], $params);
    }

    public function testSubsectionHeadSourceScopeFailsClosedWithoutParentSection(): void
    {
        self::assertSame(
            ['1=0', []],
            $this->service()->sourceActivityScope($this->scope([
                'is_sub_section_head' => true,
                'department_id' => 7,
                'section_id' => null,
                'subsection_id' => 1,
            ]), 'subsection')
        );
    }

    public function testSubsectionHeadCannotBroadenSourceScopeWithSectionView(): void
    {
        [$where, $params] = $this->service()->sourceActivityScope($this->scope([
            'is_sub_section_head' => true,
            'department_id' => 7,
            'section_id' => 12,
            'subsection_id' => 1,
        ]), 'section');

        self::assertSame(
            'w.section_id = ? AND w.subsection_id IS NULL AND c.department_id = ?',
            $where
        );
        self::assertSame([12, 7], $params);
    }

    public function testSubsectionHeadCanUseItsSectionActivityAsAWorkBreakdownParent(): void
    {
        $service = $this->service();
        $scope = $this->scope([
            'is_sub_section_head' => true,
            'department_id' => 7,
            'section_id' => 12,
            'subsection_id' => 1,
        ]);
        $sectionActivity = [
            'section_id' => 12,
            'subsection_id' => null,
            'contract_department_id' => 7,
        ];

        self::assertFalse($service->objectiveWithinScope($scope, $sectionActivity));
        self::assertTrue($service->objectiveWithinScope($scope, $sectionActivity, true));
        self::assertFalse($service->objectiveWithinScope($scope, [
            'section_id' => 13,
            'subsection_id' => null,
            'contract_department_id' => 7,
        ], true));
        self::assertFalse($service->objectiveWithinScope($scope, [
            'section_id' => 12,
            'subsection_id' => 2,
            'contract_department_id' => 7,
        ], true));
    }

    public function testSectionHeadSubsectionViewKeepsDescendantSubsectionConstraint(): void
    {
        [$where, $params] = $this->service()->viewScope($this->scope([
            'is_section_head' => true,
            'department_id' => 7,
            'section_id' => 12,
        ]), 'subsection');

        self::assertSame(
            "w.subsection_id IN (SELECT id FROM subsections WHERE section_id = ?) AND c.department_id = ? AND COALESCE(NULLIF(w.level, ''), CASE WHEN w.subsection_id IS NOT NULL THEN 'subsection' WHEN w.section_id IS NOT NULL THEN 'section' ELSE 'department' END) = 'subsection'",
            $where
        );
        self::assertSame([12, 7], $params);
    }

    public function testUnitTierScopesFailClosedWithoutDepartment(): void
    {
        [$where, $params] = $this->service()->viewScope($this->scope([
            'is_section_head' => true,
            'section_id' => 12,
        ]), 'section');

        self::assertSame(['1=0', []], [$where, $params]);
    }

    /**
     * The view-scope branches do not use the database connection, so these
     * tests can exercise their SQL and bind parameters without a DB server.
     */
    private function service(): WorkplanService
    {
        return (new ReflectionClass(WorkplanService::class))->newInstanceWithoutConstructor();
    }

    private function scope(array $overrides = []): array
    {
        return array_replace([
            'role' => 'employee',
            'is_super_admin' => false,
            'is_hr' => false,
            'is_dept_head' => false,
            'is_section_head' => false,
            'is_sub_section_head' => false,
            'department_id' => null,
            'section_id' => null,
            'subsection_id' => null,
        ], $overrides);
    }
}
