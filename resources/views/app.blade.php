<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    @viteReactRefresh
    @vite('resources/js/app.jsx')
    @inertiaHead
    <title>AgriMonitor</title>
    <link
    rel="icon"
    type="image/png"
    href="{{ asset('images/agrimonitor-logo.png') }}"
>
</head>
<body>
    @inertia
</body>
</html>