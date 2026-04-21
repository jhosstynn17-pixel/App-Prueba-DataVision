#!/bin/bash
cd /home/jhosstynn/app
npm install
# Si usas vite:
npm run build
# Mover a la carpeta de apache
sudo cp -r dist/* /var/www/html/