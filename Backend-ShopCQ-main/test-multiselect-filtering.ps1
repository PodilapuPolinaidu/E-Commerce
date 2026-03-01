# Test Multi-Select Product Filtering
# This script demonstrates the correct usage of the new multi-select filtering API

$baseUrl = "http://localhost:3000"

Write-Host "🧪 Testing Multi-Select Product Filtering" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green

# First, login to get a token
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

# Get backend data to see available IDs
Write-Host "`n📊 Getting Backend Data..." -ForegroundColor Yellow

try {
    $sizes = Invoke-RestMethod -Uri "$baseUrl/backend-data/sizes" -Method Get -Headers $headers
    $fabrics = Invoke-RestMethod -Uri "$baseUrl/backend-data/fabrics" -Method Get -Headers $headers
    $sleeveTypes = Invoke-RestMethod -Uri "$baseUrl/backend-data/sleeve-types" -Method Get -Headers $headers
    $fitTypes = Invoke-RestMethod -Uri "$baseUrl/backend-data/fit-types" -Method Get -Headers $headers
    $patterns = Invoke-RestMethod -Uri "$baseUrl/backend-data/patterns" -Method Get -Headers $headers
    $categories = Invoke-RestMethod -Uri "$baseUrl/categories" -Method Get -Headers $headers
    
    Write-Host "✅ Backend data retrieved successfully" -ForegroundColor Green
}
catch {
    Write-Host "❌ Error getting backend data: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Function to test filtering
function Test-Filter {
    param(
        [string]$Description,
        [string]$Url
    )
    
    Write-Host "`n📋 $Description" -ForegroundColor Yellow
    Write-Host "URL: $Url" -ForegroundColor Gray
    
    try {
        $response = Invoke-RestMethod -Uri $Url -Method Get -Headers $headers
        $productCount = $response.products.Count
        Write-Host "✅ Found $productCount products" -ForegroundColor Green
        
        if ($productCount -gt 0) {
            Write-Host "Sample products:" -ForegroundColor Cyan
            $response.products | Select-Object -First 2 | ForEach-Object {
                Write-Host "  - $($_.productName) (`$$($_.price))" -ForegroundColor White
            }
        }
    }
    catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.Exception.Response) {
            $errorResponse = $_.Exception.Response.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($errorResponse)
            $errorBody = $reader.ReadToEnd()
            Write-Host "Response: $errorBody" -ForegroundColor Red
        }
    }
}

# Test 1: Basic filtering without multi-select
Write-Host "`n🎯 Test 1: Basic filtering" -ForegroundColor Cyan
$basicUrl = "$baseUrl/products?categoryId=1`&subcategoryId=1"
Test-Filter -Description "Basic category and subcategory filter" -Url $basicUrl

# Test 2: Single value in multi-select fields
if ($sleeveTypes.Count -gt 0) {
    $sleeveTypeId = $sleeveTypes[0].id
    $singleUrl = "$baseUrl/products?sleeveTypeIds=$sleeveTypeId"
    Test-Filter -Description "Single sleeve type ID" -Url $singleUrl
}

# Test 3: Multiple values in multi-select fields
if ($sleeveTypes.Count -gt 1 -and $fitTypes.Count -gt 0) {
    $sleeveTypeIds = $sleeveTypes | Select-Object -First 2 | ForEach-Object { $_.id }
    $fitTypeIds = $fitTypes | Select-Object -First 2 | ForEach-Object { $_.id }
    
    $sleeveParam = $sleeveTypeIds -join ","
    $fitParam = $fitTypeIds -join ","
    
    $multiUrl = "$baseUrl/products?sleeveTypeIds=$sleeveParam`&fitTypeIds=$fitParam"
    Test-Filter -Description "Multiple sleeve types and fit types" -Url $multiUrl
}

# Test 4: Complex multi-select filtering
if ($fabrics.Count -gt 0 -and $patterns.Count -gt 0 -and $sizes.Count -gt 0) {
    $fabricIds = $fabrics | Select-Object -First 2 | ForEach-Object { $_.id }
    $patternIds = $patterns | Select-Object -First 2 | ForEach-Object { $_.id }
    $sizeIds = $sizes | Select-Object -First 2 | ForEach-Object { $_.id }
    
    $fabricParam = $fabricIds -join ","
    $patternParam = $patternIds -join ","
    $sizeParam = $sizeIds -join ","
    
    $complexUrl = "$baseUrl/products?fabricIds=$fabricParam`&patternIds=$patternParam`&sizeIds=$sizeParam`&isFeatured=true"
    Test-Filter -Description "Complex multi-select with fabrics, patterns, and sizes" -Url $complexUrl
}

# Test 5: Show what NOT to do (this should fail)
Write-Host "`n❌ Test 5: Incorrect usage (should fail)" -ForegroundColor Red
$wrongUrl = "$baseUrl/products?sleeveTypeIds=invalid`&fitTypeIds=not-a-number"
Test-Filter -Description "Invalid IDs (should fail validation)" -Url $wrongUrl

# Show correct usage examples
Write-Host "`n📚 CORRECT USAGE EXAMPLES:" -ForegroundColor Green
Write-Host "=========================" -ForegroundColor Green

Write-Host "`n✅ Correct:" -ForegroundColor Green
Write-Host "• Single value: sleeveTypeIds=1" -ForegroundColor White
Write-Host "• Multiple values: sleeveTypeIds=1,2,3" -ForegroundColor White
Write-Host "• Combined: fabricIds=1,2&fitTypeIds=3,4&patternIds=5,6" -ForegroundColor White

Write-Host "`n❌ Incorrect:" -ForegroundColor Red
Write-Host "• Non-numeric: sleeveTypeIds=abc" -ForegroundColor White
Write-Host "• Empty array: sleeveTypeIds=" -ForegroundColor White
Write-Host "• Wrong parameter: sleeveTypeId=1 (should be sleeveTypeIds)" -ForegroundColor White

Write-Host "`n🔧 Frontend Integration Tips:" -ForegroundColor Yellow
Write-Host "• Always use comma-separated numeric IDs" -ForegroundColor White
Write-Host "• Use the plural form: fabricIds, fitTypeIds, etc." -ForegroundColor White
Write-Host "• Include Authorization header: 'Bearer YOUR_TOKEN'" -ForegroundColor White
Write-Host "• Handle 403 errors by ensuring proper authentication" -ForegroundColor White

Write-Host "Multi-select filtering test completed!" -ForegroundColor Green 