# PowerShell script to check category dependencies before deletion
# This helps identify what's preventing category deletion

Write-Host "=== CATEGORY DEPENDENCY CHECKER ===" -ForegroundColor Green
Write-Host "This script helps you check what's preventing category deletion." -ForegroundColor Yellow
Write-Host ""

Write-Host "=== SQL QUERIES TO CHECK DEPENDENCIES ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. Check if category exists and get its details:" -ForegroundColor Yellow
Write-Host "SELECT id, name, description, isActive FROM categories WHERE id = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "2. Check for subcategories in this category:" -ForegroundColor Yellow
Write-Host "SELECT id, name, description, isActive FROM subcategories WHERE categoryId = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "3. Check for products in this category:" -ForegroundColor Yellow
Write-Host "SELECT id, productName, status FROM products WHERE categoryId = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "4. Check for banners in this category:" -ForegroundColor Yellow
Write-Host "SELECT id, title, isActive FROM banners WHERE categoryId = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "5. Count all dependencies for category 5:" -ForegroundColor Yellow
Write-Host "SELECT" -ForegroundColor Gray
Write-Host "  c.name as category_name," -ForegroundColor Gray
Write-Host "  COUNT(DISTINCT s.id) as subcategories_count," -ForegroundColor Gray
Write-Host "  COUNT(DISTINCT p.id) as products_count," -ForegroundColor Gray
Write-Host "  COUNT(DISTINCT b.id) as banners_count" -ForegroundColor Gray
Write-Host "FROM categories c" -ForegroundColor Gray
Write-Host "LEFT JOIN subcategories s ON c.id = s.categoryId" -ForegroundColor Gray
Write-Host "LEFT JOIN products p ON c.id = p.categoryId" -ForegroundColor Gray
Write-Host "LEFT JOIN banners b ON c.id = b.categoryId" -ForegroundColor Gray
Write-Host "WHERE c.id = 5" -ForegroundColor Gray
Write-Host "GROUP BY c.id, c.name;" -ForegroundColor Gray

Write-Host ""
Write-Host "=== SOLUTIONS ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "If you have dependencies, you need to:" -ForegroundColor Yellow
Write-Host ""

Write-Host "A. Delete related subcategories first:" -ForegroundColor Green
Write-Host "DELETE FROM subcategories WHERE categoryId = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "B. Reassign products to another category:" -ForegroundColor Green
Write-Host "UPDATE products SET categoryId = [NEW_CATEGORY_ID] WHERE categoryId = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "C. Delete or reassign banners:" -ForegroundColor Green
Write-Host "DELETE FROM banners WHERE categoryId = 5;" -ForegroundColor Gray
Write-Host "-- OR" -ForegroundColor Gray
Write-Host "UPDATE banners SET categoryId = [NEW_CATEGORY_ID] WHERE categoryId = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "D. After clearing dependencies, delete the category:" -ForegroundColor Green
Write-Host "DELETE FROM categories WHERE id = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "=== ALTERNATIVE: SOFT DELETE ===" -ForegroundColor Cyan
Write-Host "Instead of hard deleting, you can disable the category:" -ForegroundColor Yellow
Write-Host "UPDATE categories SET isActive = false WHERE id = 5;" -ForegroundColor Gray

Write-Host ""
Write-Host "=== QUICK CHECK FOR ALL CATEGORIES ===" -ForegroundColor Green
Write-Host ""

Write-Host "Check all categories and their dependency counts:" -ForegroundColor Yellow
Write-Host "SELECT" -ForegroundColor Gray
Write-Host "  c.id, c.name, c.isActive," -ForegroundColor Gray
Write-Host "  COUNT(DISTINCT s.id) as subcategories," -ForegroundColor Gray
Write-Host "  COUNT(DISTINCT p.id) as products," -ForegroundColor Gray
Write-Host "  COUNT(DISTINCT b.id) as banners" -ForegroundColor Gray
Write-Host "FROM categories c" -ForegroundColor Gray
Write-Host "LEFT JOIN subcategories s ON c.id = s.categoryId" -ForegroundColor Gray
Write-Host "LEFT JOIN products p ON c.id = p.categoryId" -ForegroundColor Gray
Write-Host "LEFT JOIN banners b ON c.id = b.categoryId" -ForegroundColor Gray
Write-Host "GROUP BY c.id, c.name, c.isActive" -ForegroundColor Gray
Write-Host "ORDER BY c.id;" -ForegroundColor Gray

Write-Host ""
Write-Host "✅ Run these queries to identify the issue!" -ForegroundColor Green 