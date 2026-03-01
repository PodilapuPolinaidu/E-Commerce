$baseUrl = "http://localhost:3000"

Write-Host "Verifying Admin Access..." -ForegroundColor Cyan

$loginData = @{
    email = "admin@example.com"
    password = "admin123"
}

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body ($loginData | ConvertTo-Json)
    $token = $loginResponse.access_token
    Write-Host "Login Success! Token obtained." -ForegroundColor Green
    
    $headers = @{
        "Authorization" = "Bearer $token"
    }
    
    $dashboardResponse = Invoke-RestMethod -Uri "$baseUrl/admin/dashboard/overview" -Method Get -Headers $headers
    Write-Host "Dashboard Access Success!" -ForegroundColor Green
    Write-Host "`nDashboard Data:" -ForegroundColor Yellow
    $dashboardResponse | ConvertTo-Json -Depth 2
    
} catch {
    Write-Host "Verification Failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $errorBody = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorBody)
        $respContent = $reader.ReadToEnd()
        Write-Host "Error Details: $respContent" -ForegroundColor Gray
    }
}
