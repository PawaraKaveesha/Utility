<?php
require_once "Database.php";

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['from'], $data['to'], $data['amount'])) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid input"]);
    exit;
}

$pdo = Database::getConnection();

try {
    $pdo->beginTransaction();

    // Check balance
    $stmt = $pdo->prepare("SELECT balance FROM accounts WHERE id = ?");
    $stmt->execute([$data['from']]);
    $balance = $stmt->fetchColumn();

    if ($balance < $data['amount']) {
        throw new Exception("Insufficient funds");
    }

    // Deduct
    $pdo->prepare("UPDATE accounts SET balance = balance - ? WHERE id = ?")
        ->execute([$data['amount'], $data['from']]);

    // Add
    $pdo->prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?")
        ->execute([$data['amount'], $data['to']]);

    // Log transaction
    $pdo->prepare("INSERT INTO transactions (from_account, to_account, amount, created_at)
                   VALUES (?, ?, ?, GETDATE())")
        ->execute([$data['from'], $data['to'], $data['amount']]);

    $pdo->commit();

    echo json_encode(["status" => "success"]);

} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(400);
    echo json_encode(["error" => $e->getMessage()]);
}
