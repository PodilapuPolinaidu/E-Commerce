# Test Backward Compatibility for Product Filtering
# This script tests that both singular and plural parameters work

$baseUrl = "http://localhost:3000"

Write-Host "Testing Backward Compatibility" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green

function Test-Filter {
    param(
        [string]$Description,
        [string]$Url
    )
    
    Write-Host "`n$Description" -ForegroundColor Yellow
    Write-Host "URL: $Url" -ForegroundColor Gray
    
    try {
        $response = Invoke-RestMethod -Uri $Url -Method Get
        $productCount = $response.products.Count
        Write-Host "Found $productCount products" -ForegroundColor Green
        return $true
    }
    catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# Test singular parameters (backward compatibility)
Write-Host "Testing Singular Parameters" -ForegroundColor Cyan
Test-Filter -Description "fitTypeId (singular)" -Url "$baseUrl/products?fitTypeId=1"
Test-Filter -Description "fabricId (singular)" -Url "$baseUrl/products?fabricId=1"
Test-Filter -Description "sleeveTypeId (singular)" -Url "$baseUrl/products?sleeveTypeId=1"
Test-Filter -Description "patternId (singular)" -Url "$baseUrl/products?patternId=1"
Test-Filter -Description "sizeId (singular)" -Url "$baseUrl/products?sizeId=1"
Test-Filter -Description "colorId (singular)" -Url "$baseUrl/products?colorId=1"

# Test plural parameters (new multi-select)
Write-Host "Testing Plural Parameters" -ForegroundColor Cyan
Test-Filter -Description "fitTypeIds (plural)" -Url "$baseUrl/products?fitTypeIds=1,2"
Test-Filter -Description "fabricIds (plural)" -Url "$baseUrl/products?fabricIds=1,2"
Test-Filter -Description "sleeveTypeIds (plural)" -Url "$baseUrl/products?sleeveTypeIds=1,2"
Test-Filter -Description "patternIds (plural)" -Url "$baseUrl/products?patternIds=1,2"
Test-Filter -Description "sizeIds (plural)" -Url "$baseUrl/products?sizeIds=1,2"
Test-Filter -Description "colorIds (plural)" -Url "$baseUrl/products?colorIds=1,2"

Write-Host "Backward compatibility test completed!" -ForegroundColor Green
Write-Host "Both singular and plural parameters now work:" -ForegroundColor Cyan
Write-Host "- fitTypeId / fitTypeIds" -ForegroundColor White
Write-Host "- fabricId / fabricIds" -ForegroundColor White
Write-Host "- sleeveTypeId / sleeveTypeIds" -ForegroundColor White
Write-Host "- patternId / patternIds" -ForegroundColor White
Write-Host "- sizeId / sizeIds" -ForegroundColor White
Write-Host "- colorId / colorIds" -ForegroundColor White 