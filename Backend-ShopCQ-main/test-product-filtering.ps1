# Test Product Filtering System
# This script demonstrates how to use the product filtering API

$baseUrl = "http://localhost:3000"

Write-Host "🛍️ Testing Product Filtering System" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green

# Function to make API calls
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
                Write-Host "  - $($_.productName) ($$$($_.price))" -ForegroundColor White
            }
        }
    }
    catch {
        Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Test 1: Get all products
Invoke-ProductFilter -Description "All Products" -Url "$baseUrl/products"

# Test 2: Filter by category (assuming category ID 1 exists)
Invoke-ProductFilter -Description "Products in Category 1" -Url "$baseUrl/products?categoryId=1"

# Test 3: Filter by subcategory (assuming subcategory ID 1 exists)
Invoke-ProductFilter -Description "Products in Subcategory 1" -Url "$baseUrl/products?subcategoryId=1"

# Test 4: Filter by gender
Invoke-ProductFilter -Description "Men's Products" -Url "$baseUrl/products?gender=men"

# Test 5: Filter by price range
Invoke-ProductFilter -Description "Products between $50-$200" -Url "$baseUrl/products?minPrice=50&maxPrice=200"

# Test 6: Filter by product type
Invoke-ProductFilter -Description "Clothing Products" -Url "$baseUrl/products?productType=clothing"

# Test 7: Filter by featured products
Invoke-ProductFilter -Description "Featured Products" -Url "$baseUrl/products?isFeatured=true"

# Test 8: Combined filters
Invoke-ProductFilter -Description "Men's Clothing under $100" -Url "$baseUrl/products?gender=men&productType=clothing&maxPrice=100"

# Test 9: Search functionality
Invoke-ProductFilter -Description "Search for 'shirt'" -Url "$baseUrl/products?search=shirt"

# Test 10: Filter by brand
Invoke-ProductFilter -Description "Nike Products" -Url "$baseUrl/products?brand=nike"

# Test 11: Get backend data for filtering options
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

# Test 12: Filter by specific sizes (if sizes exist)
if ($sizes -and $sizes.Count -gt 0) {
    $sizeIds = $sizes | Select-Object -First 2 | ForEach-Object { $_.id }
    $sizeParam = $sizeIds -join ","
    Invoke-ProductFilter -Description "Products in specific sizes" -Url "$baseUrl/products?sizeIds=$sizeParam"
}

# Test 13: Filter by specific colors (if colors exist)
if ($colors -and $colors.Count -gt 0) {
    $colorIds = $colors | Select-Object -First 2 | ForEach-Object { $_.id }
    $colorParam = $colorIds -join ","
    Invoke-ProductFilter -Description "Products in specific colors" -Url "$baseUrl/products?colorIds=$colorParam"
}

# Test 14: Complex filter combination
Write-Host "`n🎯 Complex Filter Example" -ForegroundColor Yellow
Write-Host "=========================" -ForegroundColor Yellow

$complexUrl = "$baseUrl/products?gender=men&productType=clothing&minPrice=20&maxPrice=150&isFeatured=true&limit=10"
Invoke-ProductFilter -Description "Men's featured clothing between $20-$150 (limit 10)" -Url $complexUrl

Write-Host "`n✅ Filtering test completed!" -ForegroundColor Green
Write-Host "`n💡 Frontend Integration Tips:" -ForegroundColor Cyan
Write-Host "1. Use the HTML example (frontend-filtering-example.html) for a complete UI" -ForegroundColor White
Write-Host "2. Use the React component (frontend-filtering-react.tsx) for modern apps" -ForegroundColor White
Write-Host "3. All filter parameters are optional and can be combined" -ForegroundColor White
Write-Host "4. Use sizeIds and colorIds for backend data filtering" -ForegroundColor White
Write-Host "5. The API supports pagination with page and limit parameters" -ForegroundColor White 