<?php

declare(strict_types=1);

namespace Tests\Unit\Services;

use App\Services\FinancialYearService;
use PHPUnit\Framework\TestCase;

final class FinancialYearServiceTerminalLeaveTest extends TestCase
{
    public function testEligibilityRequiresAgeStrictlyGreaterThanFiftyFive(): void
    {
        $today = new \DateTimeImmutable('2026-12-10');

        self::assertFalse(
            FinancialYearService::isEligibleForTerminalLeave('1971-12-10', $today),
            'An employee who turns 55 today is not older than 55.'
        );
        self::assertTrue(
            FinancialYearService::isEligibleForTerminalLeave('1970-12-10', $today),
            'An employee who turns 56 today is older than 55.'
        );
    }

    public function testMissingInvalidAndFutureBirthDatesAreIneligible(): void
    {
        $today = new \DateTimeImmutable('2026-12-10');

        self::assertFalse(FinancialYearService::isEligibleForTerminalLeave(null, $today));
        self::assertFalse(FinancialYearService::isEligibleForTerminalLeave('not-a-date', $today));
        self::assertFalse(FinancialYearService::isEligibleForTerminalLeave('2027-01-01', $today));
    }
}
