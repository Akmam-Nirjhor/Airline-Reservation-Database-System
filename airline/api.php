<?php
// Backend: JavaScript cannot talk to MySQL directly, so this PHP file acts as the bridge.
session_start();
header('Content-Type: application/json; charset=utf-8');

function out($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

// XAMPP default: user root, empty password
mysqli_report(MYSQLI_REPORT_OFF);
$conn = new mysqli('127.0.0.1', 'root', '', 'airline_db', 3307);
if ($conn->connect_error) out(['error' => 'Could not connect to the database. Have you imported airline_db.sql?'], 500);
$conn->set_charset('utf8mb4');

$action = $_GET['action'] ?? '';
$in = json_decode(file_get_contents('php://input'), true) ?? [];

function requireLogin() {
    if (empty($_SESSION['user'])) out(['error' => 'Please log in first'], 401);
}

// Validates flight input and returns a clean array
function flightInput($in) {
    $f = [
        'flight_number' => strtoupper(trim($in['flight_number'] ?? '')),
        'airline' => trim($in['airline'] ?? ''),
        'origin' => trim($in['origin'] ?? ''),
        'destination' => trim($in['destination'] ?? ''),
        'departure_time' => str_replace('T', ' ', $in['departure_time'] ?? ''),
        'arrival_time' => str_replace('T', ' ', $in['arrival_time'] ?? ''),
        'price' => $in['price'] ?? '',
        'seats' => $in['seats'] ?? '',
    ];
    foreach (['flight_number', 'airline', 'origin', 'destination', 'departure_time', 'arrival_time'] as $k) {
        if ($f[$k] === '') out(['error' => 'Please fill in all fields'], 400);
    }
    if (!is_numeric($f['price']) || $f['price'] < 0 || !is_numeric($f['seats']) || $f['seats'] < 0) {
        out(['error' => 'Price and seats must be valid numbers'], 400);
    }
    if (strtotime($f['arrival_time']) <= strtotime($f['departure_time'])) {
        out(['error' => 'Arrival time must be after departure time'], 400);
    }
    $f['price'] = (float)$f['price'];
    $f['seats'] = (int)$f['seats'];
    return $f;
}

switch ($action) {
    case 'register':
        $u = trim($in['username'] ?? '');
        $e = trim($in['email'] ?? '');
        $p = $in['password'] ?? '';
        if (strlen($u) < 3 || !filter_var($e, FILTER_VALIDATE_EMAIL) || strlen($p) < 6) {
            out(['error' => 'Enter a username (min 3 characters), a valid email and a password (min 6 characters)'], 400);
        }
        $hash = password_hash($p, PASSWORD_DEFAULT);
        $st = $conn->prepare('INSERT INTO users (username, email, password) VALUES (?,?,?)');
        $st->bind_param('sss', $u, $e, $hash);
        if (!$st->execute()) out(['error' => 'Username or email is already taken'], 409);
        out(['ok' => true]);

    case 'login':
        $u = trim($in['username'] ?? '');
        $st = $conn->prepare('SELECT id, username, email, password FROM users WHERE username = ? OR email = ?');
        $st->bind_param('ss', $u, $u);
        $st->execute();
        $row = $st->get_result()->fetch_assoc();
        if (!$row || !password_verify($in['password'] ?? '', $row['password'])) {
            out(['error' => 'Incorrect username/email or password'], 401);
        }
        session_regenerate_id(true);
        $_SESSION['user'] = ['id' => (int)$row['id'], 'username' => $row['username'], 'email' => $row['email']];
        out(['user' => $_SESSION['user']]);

    case 'me':
        out(['user' => $_SESSION['user'] ?? null]);

    case 'logout':
        session_destroy();
        out(['ok' => true]);

    case 'list':
        requireLogin();
        $res = $conn->query('SELECT * FROM flights ORDER BY departure_time');
        out($res->fetch_all(MYSQLI_ASSOC));

    case 'create':
        requireLogin();
        $f = flightInput($in);
        $st = $conn->prepare('INSERT INTO flights (flight_number, airline, origin, destination, departure_time, arrival_time, price, seats) VALUES (?,?,?,?,?,?,?,?)');
        $st->bind_param('ssssssdi', $f['flight_number'], $f['airline'], $f['origin'], $f['destination'], $f['departure_time'], $f['arrival_time'], $f['price'], $f['seats']);
        if (!$st->execute()) out(['error' => 'This flight number already exists'], 409);
        out(['ok' => true, 'id' => $conn->insert_id]);

    case 'update':
        requireLogin();
        $id = (int)($in['id'] ?? 0);
        $f = flightInput($in);
        $st = $conn->prepare('UPDATE flights SET flight_number=?, airline=?, origin=?, destination=?, departure_time=?, arrival_time=?, price=?, seats=? WHERE id=?');
        $st->bind_param('ssssssdii', $f['flight_number'], $f['airline'], $f['origin'], $f['destination'], $f['departure_time'], $f['arrival_time'], $f['price'], $f['seats'], $id);
        if (!$st->execute()) out(['error' => 'This flight number already exists'], 409);
        out(['ok' => true]);

    case 'delete':
        requireLogin();
        $id = (int)($in['id'] ?? 0);
        $st = $conn->prepare('DELETE FROM flights WHERE id = ?');
        $st->bind_param('i', $id);
        $st->execute();
        out(['ok' => true]);

    default:
        out(['error' => 'Unknown action'], 404);
}
