<?php
    require_once __DIR__ . "/controllers/router.php";
    require_once __DIR__ . "./controllers/cleanup.php";

    cleanup();

    Router($_SERVER["REQUEST_URI"]);