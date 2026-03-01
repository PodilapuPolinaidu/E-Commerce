# Simple Login Test
$baseUrl = "http://localhost:3000"

Write-Host "Simple Login Test" -ForegroundColor Green
Write-Host "=================" -ForegroundColor Green

# Test login
$loginData = @{
    email = "admin@example.com"
    password = "admin123"
}

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body ($loginData | ConvertTo-Json)
    Write-Host "Login successful!" -ForegroundColor Green
    Write-Host "Token: $($response.access_token.Substring(0, 20))..." -ForegroundColor Cyan
    Write-Host "User Role: $($response.user.role)" -ForegroundColor Cyan
    
    # Test admin access
    $headers = @{
        "Authorization" = "Bearer $($response.access_token)"
    }
    
    $dashboardResponse = Invoke-RestMethod -Uri "$baseUrl/admin/dashboard/overview" -Method Get -Headers $headers
    Write-Host "Admin dashboard access successful!" -ForegroundColor Green
    
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
} 