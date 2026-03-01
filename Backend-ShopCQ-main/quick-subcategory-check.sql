-- Quick subcategory check script
-- Run these queries to diagnose the subcategory issue

-- 1. Check all subcategories
SELECT 
  id, 
  name, 
  categoryId, 
  description, 
  isActive 
FROM subcategories 
ORDER BY id;

-- 2. Check subcategory 5 specifically
SELECT 
  id, 
  name, 
  categoryId, 
  description, 
  isActive 
FROM subcategories 
WHERE id = 5;

-- 3. Check subcategories with their parent categories
SELECT 
  s.id,
  s.name as subcategory_name,
  s.categoryId,
  c.name as category_name,
  s.isActive,
  CASE WHEN c.id IS NULL THEN 'ORPHANED' ELSE 'OK' END as status
FROM subcategories s
LEFT JOIN categories c ON s.categoryId = c.id
ORDER BY s.id;

-- 4. Count subcategories per category
SELECT 
  c.id, 
  c.name as category_name, 
  COUNT(s.id) as subcategory_count
FROM categories c
LEFT JOIN subcategories s ON c.id = s.categoryId
GROUP BY c.id, c.name
ORDER BY c.id;

-- 5. Check for orphaned subcategories
SELECT 
  s.id, 
  s.name, 
  s.categoryId
FROM subcategories s
LEFT JOIN categories c ON s.categoryId = c.id
WHERE c.id IS NULL; 