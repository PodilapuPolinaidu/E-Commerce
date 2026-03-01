# Test Auth Endpoints
$baseUrl = "http://localhost:3000"

Write-Host "Testing Auth Endpoints" -ForegroundColor Green
Write-Host "=====================" -ForegroundColor Green

# Test 1: Check if auth endpoints are accessible
Write-Host "`nTest 1: Checking auth endpoints..." -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth" -Method Get
    Write-Host "Auth endpoint accessible" -ForegroundColor Green
} catch {
    Write-Host "Auth endpoint error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Try to register a user
Write-Host "`nTest 2: Testing user registration..." -ForegroundColor Yellow

$registerData = @{
    name = "Test User"
    email = "test@example.com"
    password = "password123"
    phone = "1234567890"
}

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -ContentType "application/json" -Body ($registerData | ConvertTo-Json)
    Write-Host "Registration successful!" -ForegroundColor Green
    Write-Host "Response: $($response | ConvertTo-Json)" -ForegroundColor Cyan
} catch {
    Write-Host "Registration failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $errorResponse = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorResponse)
        $errorBody = $reader.ReadToEnd()
        Write-Host "Error details: $errorBody" -ForegroundColor Red
    }
}

# Test 3: Try to login
Write-Host "`nTest 3: Testing user login..." -ForegroundColor Yellow

$loginData = @{
    email = "test@example.com"
    password = "password123"
}

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body ($loginData | ConvertTo-Json)
    Write-Host "Login successful!" -ForegroundColor Green
    Write-Host "Token: $($response.access_token.Substring(0, 20))..." -ForegroundColor Cyan
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
} 