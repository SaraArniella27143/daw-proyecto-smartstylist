#!/bin/sh
set -eu

php artisan migrate --seed --force

sed -i "s/__PORT__/${PORT:-10000}/g" \
    /etc/apache2/ports.conf \
    /etc/apache2/sites-available/000-default.conf

exec apache2-foreground
