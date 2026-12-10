INSERT INTO leave_types
    (name, description, counts_weekends, count_holidays, deducted_from_annual, is_active)
SELECT
    'Terminal Leave',
    '30 calendar days for employees older than 55',
    1,
    1,
    0,
    1
WHERE NOT EXISTS (
    SELECT 1
    FROM leave_types
    WHERE LOWER(name) = 'terminal leave'
);

UPDATE leave_types
SET description = '30 calendar days for employees older than 55',
    counts_weekends = 1,
    count_holidays = 1,
    deducted_from_annual = 0,
    is_active = 1
WHERE LOWER(name) = 'terminal leave';
