<?php

declare(strict_types=1);

namespace Tests\Unit\Core;

use App\Core\Request;
use App\Middleware\AuthenticationMiddleware;
use PHPUnit\Framework\TestCase;

final class RequestTest extends TestCase
{
    private array $server;

    protected function setUp(): void
    {
        $this->server = $_SERVER;
    }

    protected function tearDown(): void
    {
        $_SERVER = $this->server;
    }

    public function testMountedSubdirectoryLoginPathIsPublicAndRouteable(): void
    {
        $_SERVER['REQUEST_METHOD'] = 'POST';
        $_SERVER['REQUEST_URI'] = '/muwascoHRv2/api/auth/login';
        $_SERVER['SCRIPT_NAME'] = '/muwascoHRv2/api.php';

        self::assertSame('/auth/login', Request::normalizeApiUri());
        self::assertSame('POST /auth/login', AuthenticationMiddleware::currentRoute());
    }

    public function testRootMountedLoginPathRemainsPublicAndRouteable(): void
    {
        $_SERVER['REQUEST_METHOD'] = 'POST';
        $_SERVER['REQUEST_URI'] = '/api/auth/login';
        $_SERVER['SCRIPT_NAME'] = '/api.php';

        self::assertSame('/auth/login', Request::normalizeApiUri());
        self::assertSame('POST /auth/login', AuthenticationMiddleware::currentRoute());
    }
}
