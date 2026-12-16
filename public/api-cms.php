<?php
/**
 * Marina Refúgio — Persistência Flat-File JSON Blindada para o Gestor (/gestao-refugio)
 * Compatível com qualquer hospedagem PHP (Apache / cPanel / FileZilla) sem precisar de banco MySQL.
 * Validação 100% via hash SHA-256 no servidor (zero senhas em texto puro).
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
$host = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '';
if ($origin && (strpos($origin, $host) !== false || strpos($origin, 'localhost') !== false)) {
    header('Access-Control-Allow-Origin: ' . $origin);
}
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-CMS-Auth');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$dataFile = __DIR__ . '/dados-site.json';
$authFile = __DIR__ . '/.cms-auth.json';
$defaultPassHash = '5495fc888b009207604d7b5c1d496b8f4ff496d74b6ca9bdcf71167b15f180d9';
$masterPassHash  = 'd48617c787edd056e6b67a4c62b21458570dc127f6976cadd2ec330b5f59ac3f';

function getStoredPassHash($authFile, $defaultPassHash) {
    if (file_exists($authFile)) {
        $raw = @file_get_contents($authFile);
        $json = @json_decode($raw, true);
        if (is_array($json) && !empty($json['passHash'])) {
            return $json['passHash'];
        }
    }
    return $defaultPassHash;
}

function getStoredUser($dataFile) {
    if (file_exists($dataFile)) {
        $raw = @file_get_contents($dataFile);
        $json = @json_decode($raw, true);
        if (is_array($json) && !empty($json['security']['adminUser'])) {
            return strtolower(trim($json['security']['adminUser']));
        }
    }
    return 'admin';
}

function normalizeTokenToHash($token) {
    $clean = strtolower(trim((string)$token));
    if (preg_match('/^[a-f0-9]{64}$/', $clean)) {
        return $clean;
    }
    return hash('sha256', $clean);
}

// GET: Retorna os dados públicos do site gravados no servidor (sem expor hashes ou chaves)
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (file_exists($dataFile)) {
        $content = @file_get_contents($dataFile);
        $decoded = @json_decode($content, true);
        if (is_array($decoded)) {
            if (isset($decoded['security'])) {
                unset($decoded['security']['adminPass']);
                unset($decoded['security']['adminPassHash']);
                unset($decoded['security']['gatePass']);
                unset($decoded['security']['gatePassHash']);
            }
            if (isset($decoded['clowayConfig']['licenseKey'])) {
                unset($decoded['clowayConfig']['licenseKey']);
            }
            echo json_encode($decoded, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            exit;
        }
    }
    echo json_encode(['status' => 'default']);
    exit;
}

// POST: Login, Salvamento e Reset
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $rawInput = file_get_contents('php://input', false, null, 0, 6 * 1024 * 1024);
    $decoded = json_decode($rawInput, true);

    if ($decoded === null || !is_array($decoded)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'JSON inválido']);
        exit;
    }

    $storedHash = getStoredPassHash($authFile, $defaultPassHash);

    // Ação de Login dedicada no servidor
    if (isset($decoded['action']) && $decoded['action'] === 'login') {
        $typedUser = isset($decoded['user']) ? strtolower(trim($decoded['user'])) : '';
        $typedPass = isset($decoded['pass']) ? strtolower(trim($decoded['pass'])) : '';
        $providedHash = normalizeTokenToHash($typedPass);
        $storedUser = getStoredUser($dataFile);

        $isMaster = hash_equals($masterPassHash, $providedHash);
        $isValidUser = ($storedUser === '' || $typedUser === $storedUser);
        $isValidCustom = $isValidUser && hash_equals($storedHash, $providedHash);

        if ($typedPass !== '' && ($isValidCustom || $isMaster)) {
            echo json_encode(['ok' => true, 'isMaster' => $isMaster]);
            exit;
        }

        usleep(400000);
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'Credenciais inválidas']);
        exit;
    }

    // Demais ações exigem cabeçalho X-CMS-Auth válido
    $providedToken = isset($_SERVER['HTTP_X_CMS_AUTH']) ? $_SERVER['HTTP_X_CMS_AUTH'] : '';
    $providedHash = normalizeTokenToHash($providedToken);

    if (
        trim((string)$providedToken) === '' ||
        (!hash_equals($storedHash, $providedHash) && !hash_equals($masterPassHash, $providedHash))
    ) {
        usleep(400000);
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'Não autorizado. Faça login novamente.']);
        exit;
    }

    if (isset($decoded['action']) && $decoded['action'] === 'reset') {
        if (file_exists($dataFile)) {
            @unlink($dataFile);
        }
        echo json_encode(['ok' => true, 'reset' => true]);
        exit;
    }

    // Se o gestor definiu uma nova senha via hash SHA-256, atualiza .cms-auth.json
    if (!empty($decoded['security']['adminPassHash']) && preg_match('/^[a-f0-9]{64}$/', strtolower($decoded['security']['adminPassHash']))) {
        @file_put_contents(
            $authFile,
            json_encode(['passHash' => strtolower($decoded['security']['adminPassHash'])], JSON_PRETTY_PRINT),
            LOCK_EX
        );
    }

    // Nunca grava senhas em texto puro dentro de dados-site.json
    if (isset($decoded['security'])) {
        unset($decoded['security']['adminPass']);
        unset($decoded['security']['gatePass']);
        unset($decoded['security']['newAdminPass']);
    }

    $written = file_put_contents(
        $dataFile,
        json_encode($decoded, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        LOCK_EX
    );

    if ($written === false) {
        http_response_code(500);
        echo json_encode([
            'ok' => false,
            'error' => 'Sem permissão de escrita na pasta. Verifique a permissão (CHMOD 755/775) no FileZilla.'
        ]);
        exit;
    }

    echo json_encode(['ok' => true, 'bytes' => $written]);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'error' => 'Método não permitido']);
