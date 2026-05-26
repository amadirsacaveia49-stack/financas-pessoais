<?php
class JWT {
    private static string $secret = 'MUDA_ESTA_CHAVE_SECRETA_EM_PRODUCAO_2025';

    // Cria um token JWT simples (header.payload.signature)
    public static function encode(array $payload): string {
        $header  = self::base64url(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $payload = self::base64url(json_encode($payload));
        $sig     = self::base64url(hash_hmac('sha256', "$header.$payload", self::$secret, true));
        return "$header.$payload.$sig";
    }

    // Valida e devolve o payload, ou lança excepção
    public static function decode(string $token): array {
        $parts = explode('.', $token);
        if (count($parts) !== 3) throw new Exception('Token inválido');

        [$header, $payload, $sig] = $parts;
        $expected = self::base64url(hash_hmac('sha256', "$header.$payload", self::$secret, true));

        if (!hash_equals($expected, $sig)) throw new Exception('Assinatura inválida');

        $data = json_decode(self::base64url_decode($payload), true);
        if ($data['exp'] < time()) throw new Exception('Token expirado');

        return $data;
    }

    private static function base64url(string $data): string {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64url_decode(string $data): string {
        return base64_decode(strtr($data, '-_', '+/'));
    }
}
