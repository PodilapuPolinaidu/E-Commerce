# Get Backend Data and Show Correct Product Filtering Parameters
# This script demonstrates the correct way to use product filtering

$baseUrl = "http://localhost:3000"

Write-Host "🔧 Getting Backend Data for Product Filtering" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green

# First, let's login to get a token
Write-Host "`n🔐 Logging in..." -ForegroundColor Yellow

$loginData = @{
    email = "admin@example.com"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginData -ContentType "application/json"
    $token = $loginResponse.access_token
    Write-Host "✅ Login successful" -ForegroundColor Green
}
catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Please make sure you have created an admin user first using create-admin-user.ps1" -ForegroundColor Yellow
    exit 1
}

# Set headers for authenticated requests
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Get backend data
Write-Host "`n📊 Getting Backend Data..." -ForegroundColor Yellow

try {
    # Get sizes
    $sizes = Invoke-RestMethod -Uri "$baseUrl/backend-data/sizes" -Method Get -Headers $headers
    Write-Host "`n📏 Available Sizes:" -ForegroundColor Cyan
    $sizes | ForEach-Object { Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White }
    
    # Get colors
    $colors = Invoke-RestMethod -Uri "$baseUrl/backend-data/colors" -Method Get -Headers $headers
    Write-Host "`n🎨 Available Colors:" -ForegroundColor Cyan
    $colors | ForEach-Object { Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White }
    
    # Get fabrics
    $fabrics = Invoke-RestMethod -Uri "$baseUrl/backend-data/fabrics" -Method Get -Headers $headers
    Write-Host "`n🧵 Available Fabrics:" -ForegroundColor Cyan
    $fabrics | ForEach-Object { Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White }
    
    # Get sleeve types
    $sleeveTypes = Invoke-RestMethod -Uri "$baseUrl/backend-data/sleeve-types" -Method Get -Headers $headers
    Write-Host "`n👕 Available Sleeve Types:" -ForegroundColor Cyan
    $sleeveTypes | ForEach-Object { Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White }
    
    # Get fit types
    $fitTypes = Invoke-RestMethod -Uri "$baseUrl/backend-data/fit-types" -Method Get -Headers $headers
    Write-Host "`n👖 Available Fit Types:" -ForegroundColor Cyan
    $fitTypes | ForEach-Object { Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White }
    
    # Get patterns
    $patterns = Invoke-RestMethod -Uri "$baseUrl/backend-data/patterns" -Method Get -Headers $headers
    Write-Host "`n🎭 Available Patterns:" -ForegroundColor Cyan
    $patterns | ForEach-Object { Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White }
    
    # Get categories
    $categories = Invoke-RestMethod -Uri "$baseUrl/categories" -Method Get -Headers $headers
    Write-Host "`n📂 Available Categories:" -ForegroundColor Cyan
    $categories | ForEach-Object { 
        Write-Host "  ID: $($_.id) - $($_.name)" -ForegroundColor White
        if ($_.subcategories) {
            $_.subcategories | ForEach-Object {
                Write-Host "    └─ ID: $($_.id) - $($_.name)" -ForegroundColor Gray
            }
        }
    }
}
catch {
    Write-Host "❌ Error getting backend data: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Show correct API usage examples
Write-Host "`n🎯 CORRECT PRODUCT FILTERING EXAMPLES" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green

Write-Host "`n✅ CORRECT Parameters:" -ForegroundColor Green
Write-Host "• sizeIds=1,2,3 (comma-separated size IDs, not size names)" -ForegroundColor White
Write-Host "• fabricId=1 (single fabric ID, not fabric name)" -ForegroundColor White
Write-Host "• sleeveTypeId=1 (single sleeve type ID, not sleeve type name)" -ForegroundColor White
Write-Host "• fitTypeId=1 (single fit type ID, not fit type name)" -ForegroundColor White
Write-Host "• patternId=1 (single pattern ID, not pattern name)" -ForegroundColor White
Write-Host "• colorIds=1,2,3 (comma-separated color IDs, not color names)" -ForegroundColor White

Write-Host "`n❌ INCORRECT Parameters (what you used):" -ForegroundColor Red
Write-Host "• sizes=S,M,L (should be sizeIds=1,2,3)" -ForegroundColor White
Write-Host "• fabric=cotton (should be fabricId=1)" -ForegroundColor White
Write-Host "• sleeveType=short (should be sleeveTypeId=1)" -ForegroundColor White
Write-Host "• fitType=regular (should be fitTypeId=1)" -ForegroundColor White
Write-Host "• pattern=striped (should be patternId=1)" -ForegroundColor White

# Show working examples
Write-Host "`n🔗 Working API Examples:" -ForegroundColor Yellow

if ($sizes.Count -gt 0 -and $categories.Count -gt 0) {
    $sizeIds = $sizes | Select-Object -First 2 | ForEach-Object { $_.id }
    $sizeParam = $sizeIds -join ","
    $categoryId = $categories[0].id
    
    Write-Host "`n1. Filter by size IDs:" -ForegroundColor Cyan
    Write-Host "   $baseUrl/products?sizeIds=$sizeParam" -ForegroundColor Gray
    
    Write-Host "`n2. Filter by category and size:" -ForegroundColor Cyan
    Write-Host "   $baseUrl/products?categoryId=$categoryId&sizeIds=$sizeParam" -ForegroundColor Gray
    
    if ($fabrics.Count -gt 0) {
        $fabricId = $fabrics[0].id
        Write-Host "`n3. Filter by fabric ID:" -ForegroundColor Cyan
        Write-Host "   $baseUrl/products?fabricId=$fabricId" -ForegroundColor Gray
    }
    
    if ($sleeveTypes.Count -gt 0) {
        $sleeveTypeId = $sleeveTypes[0].id
        Write-Host "`n4. Filter by sleeve type ID:" -ForegroundColor Cyan
        Write-Host "   $baseUrl/products?sleeveTypeId=$sleeveTypeId" -ForegroundColor Gray
    }
    
    if ($fitTypes.Count -gt 0) {
        $fitTypeId = $fitTypes[0].id
        Write-Host "`n5. Filter by fit type ID:" -ForegroundColor Cyan
        Write-Host "   $baseUrl/products?fitTypeId=$fitTypeId" -ForegroundColor Gray
    }
    
    if ($patterns.Count -gt 0) {
        $patternId = $patterns[0].id
        Write-Host "`n6. Filter by pattern ID:" -ForegroundColor Cyan
        Write-Host "   $baseUrl/products?patternId=$patternId" -ForegroundColor Gray
    }
    
    Write-Host "`n7. Complex filter example:" -ForegroundColor Cyan
    Write-Host "   $baseUrl/products?categoryId=$categoryId&sizeIds=$sizeParam&isFeatured=true" -ForegroundColor Gray
}

Write-Host "`n💡 Tips:" -ForegroundColor Yellow
Write-Host "• Always use IDs from backend-data endpoints, not names" -ForegroundColor White
Write-Host "• Use sizeIds (plural) for multiple sizes, not sizes" -ForegroundColor White
Write-Host "• Use colorIds (plural) for multiple colors, not colors" -ForegroundColor White
Write-Host "• Single values use singular form: fabricId, sleeveTypeId, etc." -ForegroundColor White
Write-Host "• Multiple values use plural form: sizeIds, colorIds" -ForegroundColor White

Write-Host "`n✅ Backend data retrieved successfully!" -ForegroundColor Green 