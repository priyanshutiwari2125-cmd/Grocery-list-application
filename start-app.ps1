# Set JAVA_HOME to the verified Android Studio JDK
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"

Write-Host "Starting FreshList Java Backend..." -ForegroundColor Green
# Start backend in a separate terminal window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; `$env:JAVA_HOME='C:\Program Files\Android\Android Studio\jbr'; ..\tools\apache-maven-3.9.6\bin\mvn spring-boot:run"

Write-Host "Starting FreshList React Frontend..." -ForegroundColor Green
# Start frontend in a separate terminal window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "Waiting for servers to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 6

Write-Host "Launching web browser..." -ForegroundColor Cyan
Start-Process "http://localhost:5173/"
