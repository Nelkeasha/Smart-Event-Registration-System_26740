#!/bin/sh
set -e
# Substitute only ${BACKEND_URL} — nginx variables like $uri, $host stay untouched.
envsubst '${BACKEND_URL}' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf
exec nginx -g 'daemon off;'
