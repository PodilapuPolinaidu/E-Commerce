# Product Type Fix Script
# This script identifies and fixes products with mismatched fields for their product type

param(
    [string]$ConnectionString = "your_connection_string_here",
    [switch]$DryRun = $true,
    [switch]$Fix = $false
)

Write-Host "🔧 Product Type Fix Script" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

if ($DryRun) {
    Write-Host "🔍 DRY RUN MODE - No changes will be made" -ForegroundColor Yellow
} else {
    Write-Host "⚠️  LIVE MODE - Changes will be applied to database" -ForegroundColor Red
    $confirmation = Read-Host "Are you sure you want to proceed? (y/N)"
    if ($confirmation -ne "y" -and $confirmation -ne "Y") {
        Write-Host "Operation cancelled." -ForegroundColor Yellow
        exit
    }
}

# Function to execute SQL query
function Invoke-SqlQuery {
    param(
        [string]$Query,
        [string]$Description
    )
    
    Write-Host "`n📋 $Description" -ForegroundColor Green
    Write-Host "Query: $Query" -ForegroundColor Gray
    
    try {
        # Replace this with your actual database connection method
        # Example for SQL Server:
        # $result = Invoke-Sqlcmd -Query $Query -ConnectionString $ConnectionString
        
        # For now, we'll just display the query
        Write-Host "✅ Query would be executed" -ForegroundColor Green
        return $true
    }
    catch {
        Write-Host "❌ Error executing query: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# 1. Identify CLOTHING products with wrong fields
Write-Host "`n🔍 Step 1: Identifying CLOTHING products with wrong fields" -ForegroundColor Blue

$clothingWrongFieldsQuery = @"
-- Find CLOTHING products that have accessory fields (should not have)
SELECT 
    id,
    productName,
    productType,
    'Has accessory fields' as issue,
    CASE 
        WHEN accessoryType IS NOT NULL AND accessoryType != '' THEN 'accessoryType'
        WHEN material IS NOT NULL AND material != '' THEN 'material'
        ELSE 'none'
    END as wrong_field
FROM products 
WHERE productType = 'clothing' 
    AND (accessoryType IS NOT NULL AND accessoryType != '' 
         OR material IS NOT NULL AND material != '')
"@

Invoke-SqlQuery -Query $clothingWrongFieldsQuery -Description "CLOTHING products with accessory fields"

# 2. Identify ACCESSORY products with wrong fields
Write-Host "`n🔍 Step 2: Identifying ACCESSORY products with wrong fields" -ForegroundColor Blue

$accessoryWrongFieldsQuery = @"
-- Find ACCESSORY products that have clothing fields (should not have)
SELECT 
    id,
    productName,
    productType,
    'Has clothing fields' as issue,
    CASE 
        WHEN fabricId IS NOT NULL AND fabricId != 0 THEN 'fabricId'
        WHEN sleeveTypeId IS NOT NULL AND sleeveTypeId != 0 THEN 'sleeveTypeId'
        WHEN fitTypeId IS NOT NULL AND fitTypeId != 0 THEN 'fitTypeId'
        WHEN patternId IS NOT NULL AND patternId != 0 THEN 'patternId'
        WHEN sizeIds IS NOT NULL AND sizeIds != '' THEN 'sizeIds'
        WHEN colorIds IS NOT NULL AND colorIds != '' THEN 'colorIds'
        ELSE 'none'
    END as wrong_field
FROM products 
WHERE productType = 'accessories' 
    AND (fabricId IS NOT NULL AND fabricId != 0
         OR sleeveTypeId IS NOT NULL AND sleeveTypeId != 0
         OR fitTypeId IS NOT NULL AND fitTypeId != 0
         OR patternId IS NOT NULL AND patternId != 0
         OR sizeIds IS NOT NULL AND sizeIds != ''
         OR colorIds IS NOT NULL AND colorIds != '')
"@

Invoke-SqlQuery -Query $accessoryWrongFieldsQuery -Description "ACCESSORY products with clothing fields"

# 3. Fix CLOTHING products (remove accessory fields)
if ($Fix) {
    Write-Host "`n🔧 Step 3: Fixing CLOTHING products" -ForegroundColor Blue
    
    $fixClothingQuery = @"
-- Remove accessory fields from CLOTHING products
UPDATE products 
SET 
    accessoryType = NULL,
    material = NULL
WHERE productType = 'clothing' 
    AND (accessoryType IS NOT NULL AND accessoryType != '' 
         OR material IS NOT NULL AND material != '')
"@

    Invoke-SqlQuery -Query $fixClothingQuery -Description "Removing accessory fields from CLOTHING products"
}

# 4. Fix ACCESSORY products (remove clothing fields)
if ($Fix) {
    Write-Host "`n🔧 Step 4: Fixing ACCESSORY products" -ForegroundColor Blue
    
    $fixAccessoryQuery = @"
-- Remove clothing fields from ACCESSORY products
UPDATE products 
SET 
    fabricId = NULL,
    sleeveTypeId = NULL,
    fitTypeId = NULL,
    patternId = NULL,
    sizeIds = NULL,
    colorIds = NULL
WHERE productType = 'accessories' 
    AND (fabricId IS NOT NULL AND fabricId != 0
         OR sleeveTypeId IS NOT NULL AND sleeveTypeId != 0
         OR fitTypeId IS NOT NULL AND fitTypeId != 0
         OR patternId IS NOT NULL AND patternId != 0
         OR sizeIds IS NOT NULL AND sizeIds != ''
         OR colorIds IS NOT NULL AND colorIds != '')
"@

    Invoke-SqlQuery -Query $fixAccessoryQuery -Description "Removing clothing fields from ACCESSORY products"
}

# 5. Quick fix for specific product ID 17
Write-Host "`n🔧 Step 5: Quick fix for product ID 17" -ForegroundColor Blue

$fixProduct17Query = @"
-- Fix product ID 17 specifically
UPDATE products 
SET 
    accessoryType = NULL,
    material = NULL
WHERE id = 17 AND productType = 'clothing'
"@

Invoke-SqlQuery -Query $fixProduct17Query -Description "Quick fix for product ID 17"

# 6. Verification queries
Write-Host "`n✅ Step 6: Verification" -ForegroundColor Blue

$verificationQuery = @"
-- Verify all products follow the rules
SELECT 
    productType,
    COUNT(*) as total_products,
    SUM(CASE WHEN productType = 'clothing' AND (accessoryType IS NOT NULL OR material IS NOT NULL) THEN 1 ELSE 0 END) as clothing_with_accessory_fields,
    SUM(CASE WHEN productType = 'accessories' AND (fabricId IS NOT NULL OR sleeveTypeId IS NOT NULL OR fitTypeId IS NOT NULL OR patternId IS NOT NULL OR sizeIds IS NOT NULL OR colorIds IS NOT NULL) THEN 1 ELSE 0 END) as accessories_with_clothing_fields
FROM products 
GROUP BY productType
"@

Invoke-SqlQuery -Query $verificationQuery -Description "Verification summary"

Write-Host "`n🎉 Script completed!" -ForegroundColor Green
if ($DryRun) {
    Write-Host "💡 To apply changes, run: .\fix-product-type.ps1 -Fix" -ForegroundColor Yellow
} 