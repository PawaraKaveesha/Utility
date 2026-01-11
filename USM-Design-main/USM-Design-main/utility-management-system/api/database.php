<?php

class Database
{
    private string $host = "localhost,1433";   // or SERVER_IP,1433
    private string $db   = "UtilityManagementSy";
    private string $user = "";
    private string $pass = "";
    private static ?PDO $conn = null;

    public static function getConnection(): PDO
    {
        if (self::$conn === null) {
            $dsn = "sqlsrv:Server=" . self::getHost() . ";Database=" . self::getDb() . ";TrustServerCertificate=true";

            try {
                self::$conn = new PDO($dsn, self::getUser(), self::getPass(), [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
                ]);
            } catch (PDOException $e) {
                http_response_code(500);
                die(json_encode([
                    "error" => "Database connection failed",
                    "details" => $e->getMessage()
                ]));
            }
        }

        return self::$conn;
    }

    private static function getHost(): string { return (new self)->host; }
    private static function getDb(): string   { return (new self)->db; }
    private static function getUser(): string { return (new self)->user; }
    private static function getPass(): string { return (new self)->pass; }
}
