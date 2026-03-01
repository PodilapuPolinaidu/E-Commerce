# Test Image URL Generation
# This script tests if product images are being served with correct URLs

$baseUrl = "http://localhost:3000"

Write-Host "Testing Image URL Generation" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green

# Function to test product images
function Test-ProductImages {
    param(
        [string]$Description,
        [string]$Url
    )
    
    Write-Host "`n$Description" -ForegroundColor Yellow
    Write-Host "URL: $Url" -ForegroundColor Gray
    
    try {
        $response = Invoke-RestMethod -Uri $Url -Method Get
        $productCount = $response.products.Count
        
        if ($productCount -gt 0) {
            Write-Host "Found $productCount products" -ForegroundColor Green
            
            # Check first product for images
            $firstProduct = $response.products[0]
            if ($firstProduct.images -and $firstProduct.images.Count -gt 0) {
                Write-Host "Product '$($firstProduct.productName)' has $($firstProduct.images.Count) images:" -ForegroundColor Cyan
                
                foreach ($image in $firstProduct.images) {
                    Write-Host "  - Image Path: $($image.imagePath)" -ForegroundColor White
                    if ($image.imageUrl) {
                        Write-Host "    Full URL: $($image.imageUrl)" -ForegroundColor Green
                        
                        # Test if the image URL is accessible
                        try {
                            $imageResponse = Invoke-WebRequest -Uri $image.imageUrl -Method Head
                            if ($imageResponse.StatusCode -eq 200) {
                                Write-Host "    Image accessible" -ForegroundColor Green
                            } else {
                                Write-Host "    Image not accessible (Status: $($imageResponse.StatusCode))" -ForegroundColor Red
                            }
                        } catch {
                            Write-Host "    Image not accessible: $($_.Exception.Message)" -ForegroundColor Red
                        }
                    } else {
                        Write-Host "    No imageUrl property" -ForegroundColor Red
                    }
                }
            } else {
                Write-Host "No images found for this product" -ForegroundColor Yellow
            }
        } else {
            Write-Host "No products found" -ForegroundColor Yellow
        }
    }
    catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Test 1: Get all products and check image URLs
Test-ProductImages -Description "All Products with Image URLs" -Url "$baseUrl/products"

# Test 2: Get a specific product by ID
Test-ProductImages -Description "Product by ID (1)" -Url "$baseUrl/products/1"

# Test 3: Get featured products
Test-ProductImages -Description "Featured Products" -Url "$baseUrl/products?isFeatured=true"

Write-Host "`nImage URL test completed!" -ForegroundColor Green
Write-Host "`nExpected Image URL Format:" -ForegroundColor Cyan
Write-Host "   http://localhost:3000/uploads/products/{productId}/{filename}" -ForegroundColor White
Write-Host "`nIf images are still not loading:" -ForegroundColor Yellow
Write-Host "1. Check if your frontend is using the correct base URL (port 3000)" -ForegroundColor White
Write-Host "2. Verify that the uploads directory exists and contains images" -ForegroundColor White
Write-Host "3. Check if the APP_URL environment variable is set correctly" -ForegroundColor White 