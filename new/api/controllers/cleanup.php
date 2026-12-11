<?php

require_once __DIR__ . "/../repository/DBAccess.php";
require_once __DIR__ . "/../services/EventsService.php";
require_once __DIR__ . "/../services/UsersEventsService.php";
require_once __DIR__ . "/../services/CalendarsService.php";
require_once __DIR__ . "/../services/UsersCalendarsService.php";

function cleanCals() {
    $calsDb = new DBAccess("calendars");

    $calendars = CalendarsService::calendarsGetAll();
    $deletedCals = array_values(array_filter($calendars, fn($x) => $x["isDeleted"] === 1));
    $calsToDelete = array_values(array_filter($deletedCals, fn($x) => count(UsersCalendarsService::getAllRelationsByCalId($x["id"])) === 0));
    foreach($calsToDelete as $cal) {
        $calsDb->deleteData($cal["id"]);
    }
}

function cleanEvents() {
    $eventsDb = new DBAccess("events");

    $events = EventsService::getAllEvents();
    $deletedEvents = array_values(array_filter($events, fn($x) => $x["isDeleted"] === 1));
    $eventsToDelete = array_values(array_filter($deletedEvents, fn($x) => count(UsersEventsService::params(null, $x["id"], null)) === 0));
    foreach($eventsToDelete as $event) {
        $eventsDb->deleteData($event["id"]);
    }
}

function cleanup() {
    date_default_timezone_set("Europe/Stockholm");
    $date = date("Y-m-d");
    $time = date("H:i:s");
    $day = date("l");

    if ($day !== "Monday") return;

    $lastCleaned = json_decode(file_get_contents(__DIR__ . "/../repository/db/cleanup.json"), true);
    if ($lastCleaned["date"] === $date) return;

    cleanEvents();
    cleanCals();

    $lastCleaned["day"] = $day;
    $lastCleaned["date"] = $date;
    $lastCleaned["time"] = $time;
    file_put_contents(__DIR__ . "/../repository/db/cleanup.json", json_encode($lastCleaned));
}