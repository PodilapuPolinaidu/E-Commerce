# Test Login Endpoint
$baseUrl = "http://localhost:3000"

Write-Host "Testing Login Endpoint" -ForegroundColor Green
Write-Host "=====================" -ForegroundColor Green

# Wait a moment for server to start
Start-Sleep -Seconds 3

# Test login
Write-Host "`nTesting login with admin credentials..." -ForegroundColor Yellow

$loginData = @{
    email = "admin@example.com"
    password = "admin123"
}

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body ($loginData | ConvertTo-Json)
    Write-Host "Login successful!" -ForegroundColor Green
    Write-Host "Token: $($response.access_token.Substring(0, 20))..." -ForegroundColor Cyan
    Write-Host "User ID: $($response.user.id)" -ForegroundColor Cyan
    Write-Host "User Role: $($response.user.role)" -ForegroundColor Cyan
    
    # Test admin dashboard access
    Write-Host "`nTesting admin dashboard access..." -ForegroundColor Yellow
    $headers = @{
        "Authorization" = "Bearer $($response.access_token)"
        "Content-Type" = "application/json"
    }
    
    try {
        $dashboardResponse = Invoke-RestMethod -Uri "$baseUrl/admin/dashboard/overview" -Method Get -Headers $headers
        Write-Host "Admin dashboard access successful!" -ForegroundColor Green
        Write-Host "Dashboard data: $($dashboardResponse | ConvertTo-Json -Depth 2)" -ForegroundColor Cyan
    } catch {
        Write-Host "Admin dashboard access failed: $($_.Exception.Message)" -ForegroundColor Red
    }
    
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
    
    # Try to register the user first
    Write-Host "`nTrying to register admin user first..." -ForegroundColor Yellow
    $registerData = @{
        name = "Admin User"
        email = "admin@example.com"
        password = "admin123"
        phone = "1234567890"
    }
    
    try {
        $registerResponse = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -ContentType "application/json" -Body ($registerData | ConvertTo-Json)
        Write-Host "Registration successful! User ID: $($registerResponse.user.id)" -ForegroundColor Green
        
        # Now try login again
        Write-Host "`nTrying login again..." -ForegroundColor Yellow
        $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body ($loginData | ConvertTo-Json)
        Write-Host "Login successful after registration!" -ForegroundColor Green
        Write-Host "Token: $($loginResponse.access_token.Substring(0, 20))..." -ForegroundColor Cyan
        
    } catch {
        Write-Host "Registration failed: $($_.Exception.Message)" -ForegroundColor Red
    }
} 