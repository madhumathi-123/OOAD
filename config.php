<?php
// Database configuration for XAMPP MySQL
// Adjust as needed.

define('DB_HOST', '127.0.0.1');
define('DB_NAME', 'timekeeper');
define('DB_USER', 'root');
// XAMPP default password for root is usually empty string
define('DB_PASS', '');

// Optional: CORS for local dev
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
