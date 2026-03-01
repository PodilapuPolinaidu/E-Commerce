# PowerShell script to check subcategories and diagnose issues
# This helps identify what's causing the 500 error

Write-Host "=== SUBCATEGORY DIAGNOSTIC TOOL ===" -ForegroundColor Green
Write-Host "This script helps you check subcategories and diagnose issues." -ForegroundColor Yellow
Write-Host ""

Write-Host "=== SQL QUERIES TO CHECK SUBCATEGORIES ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. Check if subcategory ID 5 exists:" -ForegroundColor Yellow
Write-Host "SELECT id, name, categoryId, description, isActive FROM subcategories WHERE id = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "2. Check all subcategories:" -ForegroundColor Yellow
Write-Host "SELECT id, name, categoryId, description, isActive FROM subcategories ORDER BY id;" -ForegroundColor Gray

Write-Host ""
Write-Host "3. Check subcategory with its category:" -ForegroundColor Yellow
Write-Host "SELECT s.id, s.name as subcategory_name, s.categoryId, c.name as category_name" -ForegroundColor Gray
Write-Host "FROM subcategories s" -ForegroundColor Gray
Write-Host "LEFT JOIN categories c ON s.categoryId = c.id" -ForegroundColor Gray
Write-Host "WHERE s.id = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "4. Check if category exists for subcategory 5:" -ForegroundColor Yellow
Write-Host "SELECT c.id, c.name, c.isActive FROM categories c" -ForegroundColor Gray
Write-Host "WHERE c.id = (SELECT categoryId FROM subcategories WHERE id = 5);" -ForegroundColor Gray

Write-Host ""
Write-Host "5. Check for orphaned subcategories (no parent category):" -ForegroundColor Yellow
Write-Host "SELECT s.id, s.name, s.categoryId" -ForegroundColor Gray
Write-Host "FROM subcategories s" -ForegroundColor Gray
Write-Host "LEFT JOIN categories c ON s.categoryId = c.id" -ForegroundColor Gray
Write-Host "WHERE c.id IS NULL;" -ForegroundColor Gray

Write-Host ""
Write-Host "6. Count subcategories per category:" -ForegroundColor Yellow
Write-Host "SELECT c.id, c.name as category_name, COUNT(s.id) as subcategory_count" -ForegroundColor Gray
Write-Host "FROM categories c" -ForegroundColor Gray
Write-Host "LEFT JOIN subcategories s ON c.id = s.categoryId" -ForegroundColor Gray
Write-Host "GROUP BY c.id, c.name" -ForegroundColor Gray
Write-Host "ORDER BY c.id;" -ForegroundColor Gray

Write-Host ""
Write-Host "=== POSSIBLE ISSUES ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. Subcategory ID 5 doesn't exist" -ForegroundColor Red
Write-Host "   Solution: Check what subcategories exist" -ForegroundColor Yellow

Write-Host ""
Write-Host "2. Subcategory exists but parent category is deleted" -ForegroundColor Red
Write-Host "   Solution: Fix the orphaned subcategory" -ForegroundColor Yellow

Write-Host ""
Write-Host "3. Database connection issue" -ForegroundColor Red
Write-Host "   Solution: Check database connection" -ForegroundColor Yellow

Write-Host ""
Write-Host "4. Entity relationship issue" -ForegroundColor Red
Write-Host "   Solution: Check foreign key constraints" -ForegroundColor Yellow

Write-Host ""
Write-Host "=== FIX ORPHANED SUBCATEGORIES ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "If subcategory 5 is orphaned, fix it:" -ForegroundColor Yellow
Write-Host "UPDATE subcategories SET categoryId = 1 WHERE id = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "Or delete orphaned subcategories:" -ForegroundColor Yellow
Write-Host "DELETE FROM subcategories WHERE categoryId NOT IN (SELECT id FROM categories);" -ForegroundColor Gray

Write-Host ""
Write-Host "=== TEST THE API ===" -ForegroundColor Green
Write-Host ""

Write-Host "After fixing issues, test with:" -ForegroundColor Yellow
Write-Host "curl -X GET http://localhost:3000/categories/subcategories/5" -ForegroundColor Gray

Write-Host ""
Write-Host "Or test all subcategories:" -ForegroundColor Yellow
Write-Host "curl -X GET http://localhost:3000/categories/subcategories" -ForegroundColor Gray

Write-Host ""
Write-Host "=== QUICK DIAGNOSIS ===" -ForegroundColor Green
Write-Host ""

Write-Host "Run this to see all subcategories and their status:" -ForegroundColor Yellow
Write-Host "SELECT" -ForegroundColor Gray
Write-Host "  s.id," -ForegroundColor Gray
Write-Host "  s.name as subcategory_name," -ForegroundColor Gray
Write-Host "  s.categoryId," -ForegroundColor Gray
Write-Host "  c.name as category_name," -ForegroundColor Gray
Write-Host "  s.isActive," -ForegroundColor Gray
Write-Host "  CASE WHEN c.id IS NULL THEN 'ORPHANED' ELSE 'OK' END as status" -ForegroundColor Gray
Write-Host "FROM subcategories s" -ForegroundColor Gray
Write-Host "LEFT JOIN categories c ON s.categoryId = c.id" -ForegroundColor Gray
Write-Host "ORDER BY s.id;" -ForegroundColor Gray

Write-Host ""
Write-Host "✅ Run these queries to identify the issue!" -ForegroundColor Green 