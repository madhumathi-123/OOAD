<?php
require_once __DIR__.'/db.php';
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

try {
  switch ($method) {
    case 'GET':
      $stmt = db()->query("SELECT id, label, duration_seconds, created_at FROM timer_sessions ORDER BY created_at DESC");
      echo json_encode($stmt->fetchAll());
      break;

    case 'POST':
      $body = json_decode(file_get_contents('php://input'), true) ?: [];
      $label = isset($body['label']) ? trim($body['label']) : null;
      $duration = isset($body['durationSeconds']) ? (int)$body['durationSeconds'] : 0;
      if ($duration <= 0) {
        http_response_code(400);
        echo json_encode(['message' => 'durationSeconds must be > 0']);
        break;
      }
      $stmt = db()->prepare("INSERT INTO timer_sessions(label, duration_seconds) VALUES(?, ?)");
      $stmt->execute([$label, $duration]);
      echo json_encode(['message' => 'Saved', 'id' => db()->lastInsertId()]);
      break;

    case 'DELETE':
      $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
      if ($id <= 0) {
        http_response_code(400);
        echo json_encode(['message' => 'Invalid id']);
        break;
      }
      $stmt = db()->prepare('DELETE FROM timer_sessions WHERE id = ?');
      $stmt->execute([$id]);
      echo json_encode(['message' => 'Deleted']);
      break;

    default:
      http_response_code(405);
      echo json_encode(['message' => 'Method not allowed']);
  }
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['message' => 'Server error', 'error' => $e->getMessage()]);
}
