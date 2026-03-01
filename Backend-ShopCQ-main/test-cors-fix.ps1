# Test CORS Fix for Images
$baseUrl = "http://localhost:3000"

Write-Host "Testing CORS Fix for Images" -ForegroundColor Green
Write-Host "============================" -ForegroundColor Green

# Test 1: Check if products endpoint returns imageUrl
Write-Host "`nTest 1: Checking products endpoint..." -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/products?limit=1" -Method Get
    if ($response.products.Count -gt 0) {
        $product = $response.products[0]
        Write-Host "Product: $($product.productName)" -ForegroundColor Green
        
        if ($product.images.Count -gt 0) {
            $image = $product.images[0]
            Write-Host "Image URL: $($image.imageUrl)" -ForegroundColor Cyan
            
            # Test 2: Try to access the image directly
            Write-Host "`nTest 2: Testing image access..." -ForegroundColor Yellow
            try {
                $imageResponse = Invoke-WebRequest -Uri $image.imageUrl -Method Head
                Write-Host "Image accessible: $($imageResponse.StatusCode)" -ForegroundColor Green
                
                # Check CORS headers
                $corsOrigin = $imageResponse.Headers['Access-Control-Allow-Origin']
                $corsPolicy = $imageResponse.Headers['Cross-Origin-Resource-Policy']
                
                Write-Host "CORS Origin: $corsOrigin" -ForegroundColor Cyan
                Write-Host "CORS Policy: $corsPolicy" -ForegroundColor Cyan
                
                if ($corsOrigin -eq "*" -and $corsPolicy -eq "cross-origin") {
                    Write-Host "CORS headers are properly set!" -ForegroundColor Green
                } else {
                    Write-Host "CORS headers may need adjustment" -ForegroundColor Yellow
                }
            } catch {
                Write-Host "Image access failed: $($_.Exception.Message)" -ForegroundColor Red
            }
            
            # Test 3: Try the new proxy endpoint
            Write-Host "`nTest 3: Testing proxy endpoint..." -ForegroundColor Yellow
            $filename = $image.imagePath.Split('/')[-1]
            $productId = $image.imagePath.Split('/')[-2]
            $proxyUrl = "$baseUrl/products/images/$productId/$filename"
            
            try {
                $proxyResponse = Invoke-WebRequest -Uri $proxyUrl -Method Head
                Write-Host "Proxy endpoint accessible: $($proxyResponse.StatusCode)" -ForegroundColor Green
                
                $proxyCorsOrigin = $proxyResponse.Headers['Access-Control-Allow-Origin']
                Write-Host "Proxy CORS Origin: $proxyCorsOrigin" -ForegroundColor Cyan
            } catch {
                Write-Host "Proxy endpoint failed: $($_.Exception.Message)" -ForegroundColor Red
            }
        } else {
            Write-Host "No images found for this product" -ForegroundColor Yellow
        }
    } else {
        Write-Host "No products found" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Failed to get products: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Summary ===" -ForegroundColor Green
Write-Host "If you're still getting CORS errors in your frontend:" -ForegroundColor Yellow
Write-Host "1. Make sure your frontend is using the correct image URLs" -ForegroundColor White
Write-Host "2. Try using the proxy endpoint: /products/images/{productId}/{filename}" -ForegroundColor White
Write-Host "3. Check if your frontend dev server has CORS configured" -ForegroundColor White
Write-Host "4. Clear your browser cache and try again" -ForegroundColor White 