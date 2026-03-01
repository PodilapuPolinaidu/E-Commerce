# PowerShell script to create an admin user
# This script will help you create an admin user by directly updating the database

Write-Host "=== Admin User Creation Script ===" -ForegroundColor Green
Write-Host "This script will help you create an admin user." -ForegroundColor Yellow
Write-Host ""

# Get user input
$email = Read-Host "Enter email for admin user"
$name = Read-Host "Enter name for admin user"
$password = Read-Host "Enter password for admin user" -AsSecureString

# Convert secure string to plain text
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
$plainPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

# Hash the password using bcrypt (you'll need to do this manually)
Write-Host ""
Write-Host "=== Database Update Instructions ===" -ForegroundColor Cyan
Write-Host "1. Connect to your database" -ForegroundColor White
Write-Host "2. Run the following SQL commands:" -ForegroundColor White
Write-Host ""

Write-Host "-- First, create a regular user (if not exists):" -ForegroundColor Yellow
Write-Host "INSERT INTO users (name, email, password, role, isActive, createdAt, updatedAt) VALUES ('$name', '$email', '[HASHED_PASSWORD]', 'USER', true, NOW(), NOW());" -ForegroundColor Gray

Write-Host ""
Write-Host "-- Then, update the user to admin role:" -ForegroundColor Yellow
Write-Host "UPDATE users SET role = 'ADMIN' WHERE email = '$email';" -ForegroundColor Gray

Write-Host ""
Write-Host "=== Alternative: Use the API ===" -ForegroundColor Cyan
Write-Host "1. First register a user using POST /auth/register" -ForegroundColor White
Write-Host "2. Then use the database update above to promote to admin" -ForegroundColor White
Write-Host "3. Or use the new endpoint: PATCH /users/promote/{id} (requires admin token)" -ForegroundColor White

Write-Host ""
Write-Host "=== Test the admin user ===" -ForegroundColor Cyan
Write-Host "1. Login with the admin user: POST /auth/login" -ForegroundColor White
Write-Host "2. Use the returned token in your API calls" -ForegroundColor White
Write-Host "3. Test the profile endpoint: GET /auth/profile" -ForegroundColor White

Write-Host ""
Write-Host "Note: You'll need to hash the password using bcrypt before inserting into the database." -ForegroundColor Red
Write-Host "You can use an online bcrypt generator or implement it in your application." -ForegroundColor Red 