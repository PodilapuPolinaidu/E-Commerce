# Debug Login Response
$baseUrl = "http://localhost:3000"

Write-Host "Debug Login Response" -ForegroundColor Green
Write-Host "====================" -ForegroundColor Green

$loginData = @{
    email = "admin@example.com"
    password = "admin123"
}

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body ($loginData | ConvertTo-Json)
    
    Write-Host "Login successful!" -ForegroundColor Green
    Write-Host "Full response:" -ForegroundColor Cyan
    Write-Host ($response | ConvertTo-Json -Depth 3) -ForegroundColor White
    
    # Check if user exists and has admin role
    if ($response.user) {
        Write-Host "`nUser details:" -ForegroundColor Yellow
        Write-Host "ID: $($response.user.id)" -ForegroundColor White
        Write-Host "Email: $($response.user.email)" -ForegroundColor White
        Write-Host "Role: $($response.user.role)" -ForegroundColor White
        Write-Host "Name: $($response.user.name)" -ForegroundColor White
    }
    
    if ($response.access_token) {
        Write-Host "`nToken: $($response.access_token.Substring(0, 20))..." -ForegroundColor Cyan
        
        # Test admin access
        $headers = @{
            "Authorization" = "Bearer $($response.access_token)"
        }
        
        try {
            $dashboardResponse = Invoke-RestMethod -Uri "$baseUrl/admin/dashboard/overview" -Method Get -Headers $headers
            Write-Host "`nAdmin dashboard access successful!" -ForegroundColor Green
        } catch {
            Write-Host "`nAdmin dashboard access failed: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
} 