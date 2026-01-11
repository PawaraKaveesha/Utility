<?php
require_once "Database.php";

header("Content-Type: application/json");

if (!isset($_GET['account_id'])) {
    http_response_code(400);
    echo json_encode(["error" => "Missing account_id"]);
    exit;
}

$pdo = Database::getConnection();

$stmt = $pdo->prepare("SELECT balance FROM accounts WHERE id = ?");
$stmt->execute([$_GET['account_id']]);

$balance = $stmt->fetchColumn();

echo json_encode([
    "account_id" => $_GET['account_id'],
    "balance" => $balance
]);
