# PowerShell script to clean up all products in the database
# This script removes unnecessary fields based on product type

Write-Host "=== PRODUCT DATABASE CLEANUP SCRIPT ===" -ForegroundColor Green
Write-Host "This script will clean up all products by removing fields that are not required for their product type." -ForegroundColor Yellow
Write-Host ""

Write-Host "⚠️  WARNING: This will modify your database. Make sure you have a backup!" -ForegroundColor Red
Write-Host ""

$confirmation = Read-Host "Do you want to proceed? (y/N)"
if ($confirmation -ne "y" -and $confirmation -ne "Y") {
    Write-Host "Operation cancelled." -ForegroundColor Yellow
    exit
}

Write-Host ""
Write-Host "=== STEP 1: Clean up ACCESSORY products ===" -ForegroundColor Cyan
Write-Host "Removing clothing-specific fields from accessory products..." -ForegroundColor White
Write-Host ""
Write-Host "Run this SQL:" -ForegroundColor Yellow
Write-Host "UPDATE products SET " -ForegroundColor Gray
Write-Host "  fabricId = NULL," -ForegroundColor Gray
Write-Host "  sleeveTypeId = NULL," -ForegroundColor Gray
Write-Host "  fitTypeId = NULL," -ForegroundColor Gray
Write-Host "  patternId = NULL," -ForegroundColor Gray
Write-Host "  sizeIds = NULL," -ForegroundColor Gray
Write-Host "  colorIds = NULL" -ForegroundColor Gray
Write-Host "WHERE productType = 'accessory';" -ForegroundColor Gray

Write-Host ""
Write-Host "=== STEP 2: Clean up CLOTHING products ===" -ForegroundColor Cyan
Write-Host "Removing accessory-specific fields from clothing products..." -ForegroundColor White
Write-Host ""
Write-Host "Run this SQL:" -ForegroundColor Yellow
Write-Host "UPDATE products SET " -ForegroundColor Gray
Write-Host "  accessoryType = NULL," -ForegroundColor Gray
Write-Host "  material = NULL," -ForegroundColor Gray
Write-Host "  accessoryColor = NULL," -ForegroundColor Gray
Write-Host "  warrantyPeriod = NULL" -ForegroundColor Gray
Write-Host "WHERE productType = 'clothing';" -ForegroundColor Gray

Write-Host ""
Write-Host "=== STEP 3: Fix incorrectly categorized products ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "A. Fix products marked as 'clothing' but have accessory characteristics:" -ForegroundColor Yellow
Write-Host "UPDATE products SET " -ForegroundColor Gray
Write-Host "  productType = 'accessory'," -ForegroundColor Gray
Write-Host "  fabricId = NULL," -ForegroundColor Gray
Write-Host "  sleeveTypeId = NULL," -ForegroundColor Gray
Write-Host "  fitTypeId = NULL," -ForegroundColor Gray
Write-Host "  patternId = NULL," -ForegroundColor Gray
Write-Host "  sizeIds = NULL," -ForegroundColor Gray
Write-Host "  colorIds = NULL" -ForegroundColor Gray
Write-Host "WHERE productType = 'clothing' AND accessoryType IS NOT NULL AND accessoryType != '';" -ForegroundColor Gray

Write-Host ""
Write-Host "B. Fix products marked as 'accessory' but have clothing characteristics:" -ForegroundColor Yellow
Write-Host "UPDATE products SET " -ForegroundColor Gray
Write-Host "  productType = 'clothing'," -ForegroundColor Gray
Write-Host "  accessoryType = NULL," -ForegroundColor Gray
Write-Host "  material = NULL," -ForegroundColor Gray
Write-Host "  accessoryColor = NULL," -ForegroundColor Gray
Write-Host "  warrantyPeriod = NULL" -ForegroundColor Gray
Write-Host "WHERE productType = 'accessory' AND (fabricId IS NOT NULL OR sleeveTypeId IS NOT NULL OR fitTypeId IS NOT NULL OR patternId IS NOT NULL);" -ForegroundColor Gray

Write-Host ""
Write-Host "=== STEP 4: Verification queries ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "Check for remaining inconsistencies:" -ForegroundColor Yellow
Write-Host "SELECT 'CLOTHING with accessory fields' as issue, id, productName, productType, accessoryType, material" -ForegroundColor Gray
Write-Host "FROM products WHERE productType = 'clothing' AND (accessoryType IS NOT NULL OR material IS NOT NULL);" -ForegroundColor Gray

Write-Host ""
Write-Host "SELECT 'ACCESSORY with clothing fields' as issue, id, productName, productType, fabricId, sleeveTypeId, fitTypeId, patternId" -ForegroundColor Gray
Write-Host "FROM products WHERE productType = 'accessory' AND (fabricId IS NOT NULL OR sleeveTypeId IS NOT NULL OR fitTypeId IS NOT NULL OR patternId IS NOT NULL);" -ForegroundColor Gray

Write-Host ""
Write-Host "=== STEP 5: Summary report ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Get a summary of all products:" -ForegroundColor Yellow
Write-Host "SELECT productType, COUNT(*) as total_products," -ForegroundColor Gray
Write-Host "  COUNT(CASE WHEN fabricId IS NOT NULL THEN 1 END) as with_fabric," -ForegroundColor Gray
Write-Host "  COUNT(CASE WHEN accessoryType IS NOT NULL THEN 1 END) as with_accessory_type," -ForegroundColor Gray
Write-Host "  COUNT(CASE WHEN material IS NOT NULL THEN 1 END) as with_material" -ForegroundColor Gray
Write-Host "FROM products GROUP BY productType;" -ForegroundColor Gray

Write-Host ""
Write-Host "=== QUICK FIX FOR ALL PRODUCTS (RUN THIS FIRST) ===" -ForegroundColor Green
Write-Host ""
Write-Host "This will clean up ALL products at once:" -ForegroundColor Yellow
Write-Host ""

Write-Host "-- Clean accessory products" -ForegroundColor Gray
Write-Host "UPDATE products SET fabricId = NULL, sleeveTypeId = NULL, fitTypeId = NULL, patternId = NULL, sizeIds = NULL, colorIds = NULL WHERE productType = 'accessory';" -ForegroundColor Gray

Write-Host ""
Write-Host "-- Clean clothing products" -ForegroundColor Gray
Write-Host "UPDATE products SET accessoryType = NULL, material = NULL, accessoryColor = NULL, warrantyPeriod = NULL WHERE productType = 'clothing';" -ForegroundColor Gray

Write-Host ""
Write-Host "-- Fix misclassified products" -ForegroundColor Gray
Write-Host "UPDATE products SET productType = 'accessory', fabricId = NULL, sleeveTypeId = NULL, fitTypeId = NULL, patternId = NULL, sizeIds = NULL, colorIds = NULL WHERE productType = 'clothing' AND accessoryType IS NOT NULL AND accessoryType != '';" -ForegroundColor Gray

Write-Host ""
Write-Host "UPDATE products SET productType = 'clothing', accessoryType = NULL, material = NULL, accessoryColor = NULL, warrantyPeriod = NULL WHERE productType = 'accessory' AND (fabricId IS NOT NULL OR sleeveTypeId IS NOT NULL OR fitTypeId IS NOT NULL OR patternId IS NOT NULL);" -ForegroundColor Gray

Write-Host ""
Write-Host "=== After running the cleanup ===" -ForegroundColor Cyan
Write-Host "1. Restart your application" -ForegroundColor White
Write-Host "2. Test updating products" -ForegroundColor White
Write-Host "3. The validation errors should be resolved" -ForegroundColor White
Write-Host ""

Write-Host "✅ All cleanup queries are ready to run!" -ForegroundColor Green 