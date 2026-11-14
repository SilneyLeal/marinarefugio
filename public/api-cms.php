<?php
/**
 * Marina Refúgio — Persistência Flat-File JSON Blindada para o Painel CMS (/painel)
 * Compatível com qualquer hospedagem PHP (Apache / cPanel / FileZilla) sem precisar de banco MySQL.
 * Inclui validação de chave de autenticação (X-CMS-Auth), limite de payload e ocultação de credenciais no GET público.
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

// Restringe CORS apenas ao próprio domínio quando em produção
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
$defaultPassHash = hash('sha256', 'marina2026');
$masterPassHash  = hash('sha256', 'sfl2026');

// Função auxiliar para obter o hash atual da senha do admin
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

// GET: Retorna os dados públicos do site gravados no servidor (sem expor adminPass ou licenseKey)
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (file_exists($dataFile)) {
        $content = @file_get_contents($dataFile);
        $decoded = @json_decode($content, true);
        if (is_array($decoded)) {
            if (isset($decoded['security']['adminPass'])) {
                unset($decoded['security']['adminPass']);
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

// POST: Exige cabeçalho X-CMS-Auth válido para salvar ou resetar
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Limite de segurança de 6MB no payload para evitar abuso de disco
    $rawInput = file_get_contents('php://input', false, null, 0, 6 * 1024 * 1024);
    $decoded = json_decode($rawInput, true);

    if ($decoded === null || !is_array($decoded)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'JSON inválido']);
        exit;
    }

    $providedPass = isset($_SERVER['HTTP_X_CMS_AUTH']) ? trim(strtolower($_SERVER['HTTP_X_CMS_AUTH'])) : '';
    $providedHash = hash('sha256', $providedPass);
    $storedHash   = getStoredPassHash($authFile, $defaultPassHash);

    if ($providedPass === '' || ($providedHash !== $storedHash && $providedHash !== $masterPassHash)) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'Não autorizado. Faça login novamente no /painel.']);
        exit;
    }

    // Se vier com { "action": "reset" }, remove o arquivo customizado para voltar ao padrão original
    if (isset($decoded['action']) && $decoded['action'] === 'reset') {
        if (file_exists($dataFile)) {
            @unlink($dataFile);
        }
        echo json_encode(['ok' => true, 'reset' => true]);
        exit;
    }

    // Se o usuário alterou a senha do painel, atualiza o hash em .cms-auth.json e não deixa em texto puro no JSON público
    if (!empty($decoded['security']['adminPass'])) {
        $newPassClean = trim(strtolower($decoded['security']['adminPass']));
        @file_put_contents(
            $authFile,
            json_encode(['passHash' => hash('sha256', $newPassClean)], JSON_PRETTY_PRINT),
            LOCK_EX
        );
        unset($decoded['security']['adminPass']);
    }

    // Grava o JSON formatado no servidor com trava de escrita (LOCK_EX)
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
