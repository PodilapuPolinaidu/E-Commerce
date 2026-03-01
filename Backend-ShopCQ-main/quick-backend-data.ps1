# Quick Backend Data Check
$baseUrl = "http://localhost:3000"

# Login
$loginData = @{
    email = "admin@example.com"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginData -ContentType "application/json"
    $token = $loginResponse.access_token
    
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    Write-Host "✅ Login successful" -ForegroundColor Green
    
    # Get backend data
    $sizes = Invoke-RestMethod -Uri "$baseUrl/backend-data/sizes" -Method Get -Headers $headers
    $fabrics = Invoke-RestMethod -Uri "$baseUrl/backend-data/fabrics" -Method Get -Headers $headers
    $sleeveTypes = Invoke-RestMethod -Uri "$baseUrl/backend-data/sleeve-types" -Method Get -Headers $headers
    $fitTypes = Invoke-RestMethod -Uri "$baseUrl/backend-data/fit-types" -Method Get -Headers $headers
    $patterns = Invoke-RestMethod -Uri "$baseUrl/backend-data/patterns" -Method Get -Headers $headers
    
    Write-Host "`n📊 Available Backend Data:" -ForegroundColor Yellow
    
    Write-Host "`n📏 Sizes:" -ForegroundColor Cyan
    $sizes | ForEach-Object { Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White }
    
    Write-Host "`n🧵 Fabrics:" -ForegroundColor Cyan
    $fabrics | ForEach-Object { Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White }
    
    Write-Host "`n👕 Sleeve Types:" -ForegroundColor Cyan
    $sleeveTypes | ForEach-Object { Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White }
    
    Write-Host "`n👖 Fit Types:" -ForegroundColor Cyan
    $fitTypes | ForEach-Object { Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White }
    
    Write-Host "`n🎭 Patterns:" -ForegroundColor Cyan
    $patterns | ForEach-Object { Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White }
    
    Write-Host "`n🎯 CORRECT API USAGE:" -ForegroundColor Green
    Write-Host "Instead of: sizes=S" -ForegroundColor Red
    Write-Host "Use: sizeIds=1" -ForegroundColor Green
    
    Write-Host "`nInstead of: fabric=cotton" -ForegroundColor Red
    Write-Host "Use: fabricId=1" -ForegroundColor Green
    
    Write-Host "`nInstead of: sleeveType=short" -ForegroundColor Red
    Write-Host "Use: sleeveTypeId=1" -ForegroundColor Green
    
    Write-Host "`nInstead of: fitType=regular" -ForegroundColor Red
    Write-Host "Use: fitTypeId=1" -ForegroundColor Green
    
    Write-Host "`nInstead of: pattern=striped" -ForegroundColor Red
    Write-Host "Use: patternId=1" -ForegroundColor Green
    
    # Show working example
    if ($sizes.Count -gt 0) {
        $sizeId = $sizes[0].id
        Write-Host "`n🔗 Working Example:" -ForegroundColor Yellow
        Write-Host "$baseUrl/products?categoryId=1`&subcategoryId=1`&isFeatured=true`&sizeIds=$sizeId" -ForegroundColor Gray
    }
    
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
} 