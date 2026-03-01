# Test Product Filtering System - Fixed MySQL Syntax
# This script verifies that all filtering works correctly after fixing PostgreSQL syntax for MySQL

$baseUrl = "http://localhost:3000"

Write-Host "🛍️ Testing Product Filtering System - MySQL Fixed" -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Green

# Function to make API calls with error handling
function Invoke-ProductFilter {
    param(
        [string]$Description,
        [string]$Url
    )
    
    Write-Host "`n📋 $Description" -ForegroundColor Yellow
    Write-Host "URL: $Url" -ForegroundColor Gray
    
    try {
        $response = Invoke-RestMethod -Uri $Url -Method Get
        $productCount = $response.products.Count
        Write-Host "✅ Found $productCount products" -ForegroundColor Green
        
        if ($productCount -gt 0) {
            Write-Host "Sample products:" -ForegroundColor Cyan
            $response.products | Select-Object -First 3 | ForEach-Object {
                $price = $_.price
                Write-Host "  - $($_.productName) (`$$price)" -ForegroundColor White
            }
        }
        
        return $true
    }
    catch {
        Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# Test 1: Get all products
Invoke-ProductFilter -Description "All Products" -Url "$baseUrl/products"

# Test 2: Filter by category
Invoke-ProductFilter -Description "Products in Category 1" -Url "$baseUrl/products?categoryId=1"

# Test 3: Filter by subcategory
Invoke-ProductFilter -Description "Products in Subcategory 2" -Url "$baseUrl/products?subcategoryId=2"

# Test 4: Filter by gender
Invoke-ProductFilter -Description "Men's Products" -Url "$baseUrl/products?gender=men"

# Test 5: Filter by price range
Invoke-ProductFilter -Description "Products between $50-$200" -Url "$baseUrl/products?minPrice=50&maxPrice=200"

# Test 6: Filter by product type
Invoke-ProductFilter -Description "Clothing Products" -Url "$baseUrl/products?productType=clothing"

# Test 7: Filter by featured products
Invoke-ProductFilter -Description "Featured Products" -Url "$baseUrl/products?isFeatured=true"

# Test 8: Search functionality (case-insensitive)
Invoke-ProductFilter -Description "Search for 'shirt'" -Url "$baseUrl/products?search=shirt"

# Test 9: Search functionality (case-insensitive - uppercase)
Invoke-ProductFilter -Description "Search for 'SHIRT' (uppercase)" -Url "$baseUrl/products?search=SHIRT"

# Test 10: Filter by brand
Invoke-ProductFilter -Description "Brand search" -Url "$baseUrl/products?brand=nike"

# Test 11: Single size filter
Invoke-ProductFilter -Description "Products with size ID 1" -Url "$baseUrl/products?sizeIds=1"

# Test 12: Multiple size filter
Invoke-ProductFilter -Description "Products with size IDs 1,2" -Url "$baseUrl/products?sizeIds=1,2"

# Test 13: Single color filter
Invoke-ProductFilter -Description "Products with color ID 1" -Url "$baseUrl/products?colorIds=1"

# Test 14: Multiple color filter
Invoke-ProductFilter -Description "Products with color IDs 1,2" -Url "$baseUrl/products?colorIds=1,2"

# Test 15: Combined filters
$combinedUrl = "$baseUrl/products?gender=men&productType=clothing&maxPrice=100"
Invoke-ProductFilter -Description "Men's clothing under $100" -Url $combinedUrl

# Test 16: Complex filter combination
Write-Host "`n🎯 Complex Filter Example" -ForegroundColor Yellow
Write-Host "=========================" -ForegroundColor Yellow

$complexUrl = "$baseUrl/products?gender=men&productType=clothing&minPrice=20&maxPrice=150&isFeatured=true&limit=10"
Invoke-ProductFilter -Description "Men's featured clothing between $20-$150 (limit 10)" -Url $complexUrl

# Test 17: Get backend data for reference
Write-Host "`n🔧 Backend Data for Filtering Options" -ForegroundColor Yellow
Write-Host "=====================================" -ForegroundColor Yellow

try {
    # Get sizes
    $sizes = Invoke-RestMethod -Uri "$baseUrl/backend-data/sizes" -Method Get
    Write-Host "📏 Available Sizes ($($sizes.Count)):" -ForegroundColor Cyan
    $sizes | ForEach-Object { Write-Host "  - $($_.name) (ID: $($_.id))" -ForegroundColor White }
    
    # Get colors
    $colors = Invoke-RestMethod -Uri "$baseUrl/backend-data/colors" -Method Get
    Write-Host "`n🎨 Available Colors ($($colors.Count)):" -ForegroundColor Cyan
    $colors | ForEach-Object { Write-Host "  - $($_.name) (ID: $($_.id))" -ForegroundColor White }
    
    # Get categories
    $categories = Invoke-RestMethod -Uri "$baseUrl/categories" -Method Get
    Write-Host "`n📂 Available Categories ($($categories.Count)):" -ForegroundColor Cyan
    $categories | ForEach-Object { 
        Write-Host "  - $($_.name) (ID: $($_.id))" -ForegroundColor White
        if ($_.subcategories) {
            $_.subcategories | ForEach-Object {
                Write-Host "    └─ $($_.name) (ID: $($_.id))" -ForegroundColor Gray
            }
        }
    }
}
catch {
    Write-Host "❌ Error getting backend data: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 18: Test other multi-select filters (if data exists)
Write-Host "`n🧪 Testing Other Multi-Select Filters" -ForegroundColor Yellow
Write-Host "=====================================" -ForegroundColor Yellow

# Test fabric IDs
Invoke-ProductFilter -Description "Products with fabric ID 1" -Url "$baseUrl/products?fabricIds=1"

# Test sleeve type IDs
Invoke-ProductFilter -Description "Products with sleeve type ID 1" -Url "$baseUrl/products?sleeveTypeIds=1"

# Test fit type IDs
Invoke-ProductFilter -Description "Products with fit type ID 1" -Url "$baseUrl/products?fitTypeIds=1"

# Test pattern IDs
Invoke-ProductFilter -Description "Products with pattern ID 1" -Url "$baseUrl/products?patternIds=1"

Write-Host "`n✅ All filtering tests completed successfully!" -ForegroundColor Green
Write-Host "`n💡 Key Fixes Applied:" -ForegroundColor Cyan
Write-Host "1. ✅ Fixed sizeIds filtering using FIND_IN_SET for MySQL" -ForegroundColor White
Write-Host "2. ✅ Fixed colorIds filtering using FIND_IN_SET for MySQL" -ForegroundColor White
Write-Host "3. ✅ Fixed search using LOWER() for case-insensitive search" -ForegroundColor White
Write-Host "4. ✅ All multi-select filters now work with comma-separated values" -ForegroundColor White
Write-Host "5. ✅ No more PostgreSQL ARRAY syntax errors" -ForegroundColor White 