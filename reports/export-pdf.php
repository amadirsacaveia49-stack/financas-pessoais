<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../utils/jwt.php';

// Token via query string (igual ao CSV)
$token = $_GET['token'] ?? '';
try {
    $user = JWT::decode($token);
} catch (Exception $e) {
    http_response_code(401);
    echo 'Token inválido';
    exit;
}

$userId = $user['sub'];
$db     = (new Database())->getConnection();

$from = $_GET['from'] ?? date('Y-m-01');
$to   = $_GET['to']   ?? date('Y-m-d');

// Dados do utilizador
$stmtUser = $db->prepare('SELECT name, email FROM users WHERE id = ?');
$stmtUser->execute([$userId]);
$userData = $stmtUser->fetch();

// Transacções
$stmt = $db->prepare(
    'SELECT t.date, t.type, t.amount, c.name AS category, t.notes
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = ? AND t.date BETWEEN ? AND ?
     ORDER BY t.date DESC'
);
$stmt->execute([$userId, $from, $to]);
$rows = $stmt->fetchAll();

// Totais
$totalIncome  = 0;
$totalExpense = 0;
foreach ($rows as $r) {
    if ($r['type'] === 'income') $totalIncome  += (float)$r['amount'];
    else                          $totalExpense += (float)$r['amount'];
}
$balance = $totalIncome - $totalExpense;

function fmtKz(float $v): string {
    return number_format($v, 2, ',', '.') . ' Kz';
}
function fmtDate(string $d): string {
    $parts = explode('-', $d);
    return count($parts) === 3 ? "{$parts[2]}/{$parts[1]}/{$parts[0]}" : $d;
}

header('Content-Type: application/pdf');
header('Content-Disposition: attachment; filename="relatorio_' . $from . '_' . $to . '.pdf"');

// ── Gerar PDF puro em PHP (sem bibliotecas externas) ──
// Usamos o formato PDF mínimo escrito à mão

$rows_pdf = [];
foreach ($rows as $r) {
    $rows_pdf[] = [
        fmtDate($r['date']),
        $r['type'] === 'income' ? 'Receita' : 'Despesa',
        fmtKz((float)$r['amount']),
        $r['category'] ?? '-',
        $r['notes'] ?: '-',
    ];
}

// Helper: escapar texto para PDF
function pdfStr(string $s): string {
    $s = mb_convert_encoding($s, 'windows-1252', 'UTF-8');
    return str_replace(['\\','(',')',"\r","\n"], ['\\\\','\\(','\\)','',''], $s);
}

// Construir conteúdo da página como stream
$pageW = 595; // A4 largura pts
$pageH = 842; // A4 altura pts
$margin = 40;
$colWidths = [60, 55, 75, 90, 180]; // Data, Tipo, Montante, Categoria, Notas
$rowH = 18;
$y = $pageH - $margin;

ob_start();

// -- Cabeçalho do relatório --
$lines = [];
$addText = function(string $text, float $x, float $y, float $size, bool $bold = false) use (&$lines) {
    $font = $bold ? '/F2' : '/F1';
    $lines[] = "BT $font $size Tf $x $y Td (" . pdfStr($text) . ") Tj ET";
};
$addLine = function(float $x1, float $y1, float $x2, float $y2, string $color = '0 0 0') use (&$lines) {
    $lines[] = "$color RG $x1 $y1 m $x2 $y2 l S";
};
$addRect = function(float $x, float $y, float $w, float $h, string $fill) use (&$lines) {
    $lines[] = "$fill rg $x $y $w $h re f";
};

// Fundo do cabeçalho
$addRect($margin, $pageH - $margin - 60, $pageW - 2*$margin, 60, '0.055 0.055 0.059');
$addText('FinançasPro — Relatório de Transacções', $margin + 10, $pageH - $margin - 22, 14, true);
$addText('Utilizador: ' . $userData['name'] . ' (' . $userData['email'] . ')', $margin + 10, $pageH - $margin - 38, 9);
$addText('Período: ' . fmtDate($from) . ' a ' . fmtDate($to), $margin + 10, $pageH - $margin - 52, 9);

// Resumo financeiro
$y = $pageH - $margin - 80;
$addText('RESUMO', $margin, $y, 10, true);
$y -= 16;
$addText('Total Receitas:', $margin, $y, 9);
$addText(fmtKz($totalIncome), $margin + 100, $y, 9);
$y -= 14;
$addText('Total Despesas:', $margin, $y, 9);
$addText(fmtKz($totalExpense), $margin + 100, $y, 9);
$y -= 14;
$addText('Saldo:', $margin, $y, 9, true);
$addText(fmtKz($balance), $margin + 100, $y, 9, true);

// Linha divisória
$y -= 14;
$addLine($margin, $y, $pageW - $margin, $y);

// Cabeçalho da tabela
$y -= 16;
$addRect($margin, $y - 4, $pageW - 2*$margin, 18, '0.91 0.66 0.22');
$headers = ['Data', 'Tipo', 'Montante', 'Categoria', 'Notas'];
$x = $margin + 4;
foreach ($headers as $i => $h) {
    $addText($h, $x, $y + 2, 8, true);
    $x += $colWidths[$i];
}
$y -= 4;

// Linhas da tabela
$alt = false;
foreach ($rows_pdf as $row) {
    $y -= $rowH;
    if ($y < $margin + 30) break; // Página cheia (simplificado)
    if ($alt) $addRect($margin, $y - 4, $pageW - 2*$margin, $rowH, '0.95 0.95 0.95');
    $x = $margin + 4;
    foreach ($row as $i => $cell) {
        // Truncar texto longo
        $max = (int)($colWidths[$i] / 5.5);
        $cell = mb_strlen($cell) > $max ? mb_substr($cell, 0, $max - 1) . '…' : $cell;
        $addText($cell, $x, $y + 2, 7.5);
        $x += $colWidths[$i];
    }
    $alt = !$alt;
}

// Rodapé
$addLine($margin, $margin + 18, $pageW - $margin, $margin + 18);
$addText('Gerado em ' . date('d/m/Y H:i'), $margin, $margin + 6, 7);
$addText('FinançasPro — Sistema de Gestão Financeira Pessoal', $pageW/2 - 100, $margin + 6, 7);

$contentStream = implode("\n", $lines);
$streamLen = strlen($contentStream);

// Construir PDF
$objects = [];

// obj 1 — catálogo
$objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
// obj 2 — páginas
$objects[2] = "<< /Type /Pages /Kids [3 0 R] /Count 1 >>";
// obj 3 — página
$objects[3] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 $pageW $pageH] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>";
// obj 4 — conteúdo
$objects[4] = "<< /Length $streamLen >>\nstream\n$contentStream\nendstream";
// obj 5 — fonte regular
$objects[5] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
// obj 6 — fonte bold
$objects[6] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";

$pdf = "%PDF-1.4\n";
$offsets = [];
$n = 1;
foreach ($objects as $num => $body) {
    $offsets[$num] = strlen($pdf);
    $pdf .= "$num 0 obj\n$body\nendobj\n";
}

$xrefOffset = strlen($pdf);
$pdf .= "xref\n0 " . (count($objects) + 1) . "\n";
$pdf .= "0000000000 65535 f \n";
foreach ($offsets as $off) {
    $pdf .= str_pad($off, 10, '0', STR_PAD_LEFT) . " 00000 n \n";
}
$pdf .= "trailer\n<< /Size " . (count($objects) + 1) . " /Root 1 0 R >>\n";
$pdf .= "startxref\n$xrefOffset\n%%EOF";

ob_end_clean();
echo $pdf;
