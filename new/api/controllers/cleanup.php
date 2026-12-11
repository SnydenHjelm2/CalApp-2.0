<?php

require_once __DIR__ . "/../repository/DBAccess.php";

function cleanDb() {
    
}

function cleanup() {
    date_default_timezone_set("Europe/Stockholm");
    $date = date("Y-m-d");
    $time = date("H:i:s");
    $day = date("l");

    if ($day !== "Monday") return;

    $lastCleaned = json_decode(file_get_contents(__DIR__ . "/../repository/db/cleanup.json"), true);
    if ($lastCleaned["date"] === $date) return;

    cleanDb();

    $lastCleaned["day"] = $day;
    $lastCleaned["date"] = $date;
    $lastCleaned["time"] = $time;
    file_put_contents(__DIR__ . "/../repository/db/cleanup.json", json_encode($lastCleaned));
}