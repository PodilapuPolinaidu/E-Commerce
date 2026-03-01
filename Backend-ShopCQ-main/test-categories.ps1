# Test Categories and Products Filtering
$baseUrl = "http://localhost:3000"

Write-Host "Testing Categories and Products Filtering" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green

# Test 1: Get all categories
Write-Host "`nTest 1: Getting all categories..." -ForegroundColor Yellow

try {
    $categories = Invoke-RestMethod -Uri "$baseUrl/categories" -Method Get
    Write-Host "Found $($categories.Count) categories:" -ForegroundColor Green
    
    foreach ($category in $categories) {
        Write-Host "  - ID: $($category.id), Name: $($category.name)" -ForegroundColor White
        if ($category.subcategories) {
            foreach ($subcategory in $category.subcategories) {
                Write-Host "    └─ Subcategory: ID $($subcategory.id), Name: $($subcategory.name), Gender: $($subcategory.gender)" -ForegroundColor Gray
            }
        }
    }
} catch {
    Write-Host "Failed to get categories: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Get backend data for filtering options
Write-Host "`nTest 2: Getting backend data for filtering..." -ForegroundColor Yellow

try {
    # Get colors
    $colors = Invoke-RestMethod -Uri "$baseUrl/backend-data/colors" -Method Get
    Write-Host "Available Colors ($($colors.Count)):" -ForegroundColor Cyan
    $colors | ForEach-Object { Write-Host "  - ID: $($_.id), Name: $($_.name)" -ForegroundColor White }
    
    # Get sizes
    $sizes = Invoke-RestMethod -Uri "$baseUrl/backend-data/sizes" -Method Get
    Write-Host "`nAvailable Sizes ($($sizes.Count)):" -ForegroundColor Cyan
    $sizes | ForEach-Object { Write-Host "  - ID: $($_.id), Name: $($_.name)" -ForegroundColor White }
    
    # Get fabrics
    $fabrics = Invoke-RestMethod -Uri "$baseUrl/backend-data/fabrics" -Method Get
    Write-Host "`nAvailable Fabrics ($($fabrics.Count)):" -ForegroundColor Cyan
    $fabrics | ForEach-Object { Write-Host "  - ID: $($_.id), Name: $($_.name)" -ForegroundColor White }
    
} catch {
    Write-Host "Failed to get backend data: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Test product filtering with correct values
Write-Host "`nTest 3: Testing product filtering..." -ForegroundColor Yellow

# Correct filter values
$filterUrl = "$baseUrl/products?categoryId=1&subcategoryId=1&gender=WOMEN&limit=5"

Write-Host "Testing URL: $filterUrl" -ForegroundColor Gray

try {
    $products = Invoke-RestMethod -Uri $filterUrl -Method Get
    Write-Host "Found $($products.products.Count) products" -ForegroundColor Green
    
    foreach ($product in $products.products) {
        Write-Host "  - $($product.productName) (Price: $($product.price)) - Gender: $($product.gender)" -ForegroundColor White
    }
} catch {
    Write-Host "Filtering failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Filter Options Summary ===" -ForegroundColor Green
Write-Host "Gender values: MEN, WOMEN, UNISEX, KIDS" -ForegroundColor White
Write-Host "Product types: CLOTHING, ACCESSORY" -ForegroundColor White
Write-Host "Status values: ACTIVE, INACTIVE, all" -ForegroundColor White
Write-Host "Use the backend-data endpoints to get valid IDs for filtering" -ForegroundColor White 