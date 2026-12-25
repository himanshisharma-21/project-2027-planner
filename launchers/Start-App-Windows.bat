@echo off
title Project 2027 Offline Planner
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
  python launch_desktop.py
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    py launch_desktop.py
  ) else (
    echo Python is not installed. Opening index.html directly in your browser...
    start "" "%~dp0..\index.html"
  )
)
