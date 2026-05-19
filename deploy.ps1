# Start the Flask extraction backend in a new window
Write-Host "Starting Flask backend on port 5000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; python app.py"

# Build the Next.js application
Write-Host "Building Next.js application..." -ForegroundColor Cyan
npm run build

# Start the Next.js application on port 3000
Write-Host "Starting Next.js on port 3000..." -ForegroundColor Green
$env:PORT="3000"
npm run start
