# PowerShell script to create trouser subcategory

$url = "http://localhost:3000/categories/subcategories"

$body = @{
    name = "trouser"
    categoryId = 1
    gender = "UNISEX"
    description = "All trousers"
    isActive = $true
} | ConvertTo-Json

$headers = @{
    "Content-Type" = "application/json"
    "accept" = "*/*"
}

try {
    Write-Host "Creating subcategory 'trouser'..." -ForegroundColor Yellow
    
    $response = Invoke-RestMethod -Uri $url -Method POST -Body $body -Headers $headers
    
    Write-Host "✅ Subcategory created successfully!" -ForegroundColor Green
    Write-Host "Response:" -ForegroundColor Cyan
    $response | ConvertTo-Json -Depth 10
}
catch {
    Write-Host "❌ Error creating subcategory:" -ForegroundColor Red
    Write-Host "Status: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    Write-Host "Message: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response Body: $responseBody" -ForegroundColor Red
    }
} 