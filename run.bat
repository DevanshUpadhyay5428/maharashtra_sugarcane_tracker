@echo off
setlocal
title Maharashtra Sugarcane Supply Chain Tracker (Spring Boot)

cd /d "%~dp0"
echo Starting the authenticated Spring Boot application...
echo Open http://localhost:8080/auth to sign in.
call mvnw.cmd spring-boot:run
exit /b %ERRORLEVEL%
