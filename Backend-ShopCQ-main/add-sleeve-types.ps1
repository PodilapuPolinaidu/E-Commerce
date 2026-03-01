# Add Sleeve Types Script
# This script adds sleeve types via the API

$API_URL = "http://localhost:3000/backend-data"
$ADMIN_TOKEN = "YOUR_ADMIN_JWT_TOKEN"  # Replace with actual admin token

$sleeveTypes = @(
    @{ name = "Short Sleeve"; description = "Sleeves that cover only the shoulder and upper arm" },
    @{ name = "Long Sleeve"; description = "Full length sleeves covering the entire arm" },
    @{ name = "Half Sleeve"; description = "Sleeves that cover half the arm" },
    @{ name = "Sleeveless"; description = "No sleeves, arms completely exposed" },
    @{ name = "3/4 Sleeve"; description = "Sleeves that reach three-quarters down the arm" },
    @{ name = "Cap Sleeve"; description = "Short sleeves that cover the top of the shoulder" },
    @{ name = "Raglan"; description = "Sleeves that extend diagonally from underarm to collar" },
    @{ name = "Puffed Sleeve"; description = "Sleeves gathered at the shoulder for volume" },
    @{ name = "Bell Sleeve"; description = "Sleeves that flare out from the elbow or wrist" },
    @{ name = "Batwing Sleeve"; description = "Sleeves that are draped and wider at the wrist" }
)

Write-Host "Adding Sleeve Types..." -ForegroundColor Green

$headers = @{
    "Authorization" = "Bearer $ADMIN_TOKEN"
    "Content-Type" = "application/json"
}

foreach ($sleeveType in $sleeveTypes) {
    $body = $sleeveType | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "$API_URL/sleeve-types" `
            -Method POST `
            -Headers $headers `
            -Body $body
        
        Write-Host "✓ Created: $($sleeveType.name)" -ForegroundColor Green
    } catch {
        Write-Host "✗ Failed: $($sleeveType.name)" -ForegroundColor Red
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`nDone!" -ForegroundColor Green
