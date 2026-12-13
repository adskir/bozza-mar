<?php
// Modulo contatto della home (13.12.2026): invia la richiesta a Mar via email (OVH mail()).
// Nessun dato viene salvato sul server.
$to = 'marjoriericse1@gmail.com';
$back = '/#founders';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { header('Location: ' . $back); exit; }
$clean = function ($k, $max) { return trim(mb_substr(str_replace(["\r", "\n"], ' ', strip_tags($_POST[$k] ?? '')), 0, $max)); };
if ($clean('sito', 200) !== '') { header('Location: /?inviato=1#founders'); exit; } // honeypot anti-spam
$nome = $clean('nome', 80);
$tel = $clean('telefono', 30);
$int = $clean('interesse', 40);
$ok = in_array($int, ['CRIOLLA PRIVATE', 'CRIOLLA WEDDING', 'CRIOLLA WORLD', 'Non lo so ancora'], true);
if ($nome === '' || !preg_match('/^[0-9 +().\-]{6,30}$/', $tel) || !$ok || empty($_POST['privacy'])) {
  header('Location: /?errore=1#founders'); exit;
}
$subject = '=?UTF-8?B?' . base64_encode('Nuova richiesta dal sito: ' . $int) . '?=';
$body = "Nome: $nome\nTelefono: $tel\nInteresse: $int\nPrivacy: accettata\nData: " . date('d/m/Y H:i') . "\n";
$headers = "From: Sito Mar La Criolla <noreply@marlacriolla.com>\r\nContent-Type: text/plain; charset=UTF-8\r\n";
$sent = mail($to, $subject, $body, $headers);
header('Location: /?' . ($sent ? 'inviato=1' : 'errore=1') . '#founders');
