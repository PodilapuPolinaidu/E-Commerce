-- =====================================================
-- SMART CLOTHING CLEANUP SCRIPT
-- This script intelligently cleans up clothing products
-- based on their category/subcategory
-- =====================================================

-- =====================================================
-- STEP 1: Clean up BOTTOMS/PANTS (no sleeve type needed)
-- =====================================================

-- Remove sleeve type from bottoms/pants
UPDATE products SET 
  sleeveTypeId = NULL
WHERE productType = 'clothing' 
  AND subCategoryId IN (
    SELECT id FROM subcategories 
    WHERE name ILIKE '%pant%' 
       OR name ILIKE '%trouser%' 
       OR name ILIKE '%jean%' 
       OR name ILIKE '%short%' 
       OR name ILIKE '%legging%' 
       OR name ILIKE '%skirt%' 
       OR name ILIKE '%bottom%'
  );

-- =====================================================
-- STEP 2: Clean up TOPS/SHIRTS (sleeve type is relevant)
-- =====================================================

-- Keep sleeve type for tops/shirts, but remove if not applicable
UPDATE products SET 
  sleeveTypeId = NULL
WHERE productType = 'clothing' 
  AND subCategoryId IN (
    SELECT id FROM subcategories 
    WHERE name ILIKE '%tank%' 
       OR name ILIKE '%sleeveless%' 
       OR name ILIKE '%vest%'
  );

-- =====================================================
-- STEP 3: Clean up ACCESSORIES (remove all clothing fields)
-- =====================================================

UPDATE products SET 
  fabricId = NULL,
  sleeveTypeId = NULL,
  fitTypeId = NULL,
  patternId = NULL,
  sizeIds = NULL,
  colorIds = NULL
WHERE productType = 'accessory';

-- =====================================================
-- STEP 4: Clean up CLOTHING (remove accessory fields)
-- =====================================================

UPDATE products SET 
  accessoryType = NULL,
  material = NULL,
  accessoryColor = NULL,
  warrantyPeriod = NULL
WHERE productType = 'clothing';

-- =====================================================
-- STEP 5: Fix misclassified products
-- =====================================================

-- Products with accessoryType but marked as clothing
UPDATE products SET 
  productType = 'accessory',
  fabricId = NULL,
  sleeveTypeId = NULL,
  fitTypeId = NULL,
  patternId = NULL,
  sizeIds = NULL,
  colorIds = NULL
WHERE productType = 'clothing' 
  AND accessoryType IS NOT NULL 
  AND accessoryType != '';

-- Products with clothing fields but marked as accessory
UPDATE products SET 
  productType = 'clothing',
  accessoryType = NULL,
  material = NULL,
  accessoryColor = NULL,
  warrantyPeriod = NULL
WHERE productType = 'accessory' 
  AND (fabricId IS NOT NULL OR sleeveTypeId IS NOT NULL OR fitTypeId IS NOT NULL OR patternId IS NOT NULL);

-- =====================================================
-- STEP 6: Verification queries
-- =====================================================

-- Check bottoms with sleeve type (should be none)
SELECT 
  'BOTTOMS with sleeve type' as issue,
  p.id, p.productName, p.productType, s.name as subcategory, p.sleeveTypeId
FROM products p
JOIN subcategories s ON p.subCategoryId = s.id
WHERE p.productType = 'clothing' 
  AND p.sleeveTypeId IS NOT NULL
  AND (s.name ILIKE '%pant%' 
       OR s.name ILIKE '%trouser%' 
       OR s.name ILIKE '%jean%' 
       OR s.name ILIKE '%short%' 
       OR s.name ILIKE '%legging%' 
       OR s.name ILIKE '%skirt%' 
       OR s.name ILIKE '%bottom%');

-- Check remaining inconsistencies
SELECT 
  'CLOTHING with accessory fields' as issue,
  id, productName, productType, accessoryType, material
FROM products 
WHERE productType = 'clothing' 
  AND (accessoryType IS NOT NULL OR material IS NOT NULL);

SELECT 
  'ACCESSORY with clothing fields' as issue,
  id, productName, productType, fabricId, sleeveTypeId, fitTypeId, patternId
FROM products 
WHERE productType = 'accessory' 
  AND (fabricId IS NOT NULL OR sleeveTypeId IS NOT NULL OR fitTypeId IS NOT NULL OR patternId IS NOT NULL);

-- =====================================================
-- STEP 7: Summary report
-- =====================================================

SELECT 
  p.productType,
  s.name as subcategory,
  COUNT(*) as total_products,
  COUNT(CASE WHEN p.fabricId IS NOT NULL THEN 1 END) as with_fabric,
  COUNT(CASE WHEN p.sleeveTypeId IS NOT NULL THEN 1 END) as with_sleeve_type,
  COUNT(CASE WHEN p.accessoryType IS NOT NULL THEN 1 END) as with_accessory_type
FROM products p
LEFT JOIN subcategories s ON p.subCategoryId = s.id
GROUP BY p.productType, s.name
ORDER BY p.productType, s.name;

-- =====================================================
-- STEP 8: Category-based field requirements
-- =====================================================

-- Show which fields are relevant for each subcategory
SELECT 
  s.name as subcategory,
  CASE 
    WHEN s.name ILIKE '%pant%' OR s.name ILIKE '%trouser%' OR s.name ILIKE '%jean%' OR s.name ILIKE '%short%' OR s.name ILIKE '%legging%' OR s.name ILIKE '%skirt%' OR s.name ILIKE '%bottom%'
    THEN 'BOTTOMS - No sleeve type needed'
    WHEN s.name ILIKE '%shirt%' OR s.name ILIKE '%top%' OR s.name ILIKE '%blouse%' OR s.name ILIKE '%t-shirt%' OR s.name ILIKE '%sweater%' OR s.name ILIKE '%jacket%' OR s.name ILIKE '%coat%'
    THEN 'TOPS - Sleeve type relevant'
    WHEN s.name ILIKE '%tank%' OR s.name ILIKE '%sleeveless%' OR s.name ILIKE '%vest%'
    THEN 'SLEEVELESS - No sleeve type needed'
    ELSE 'UNKNOWN - Check manually'
  END as field_requirements
FROM subcategories s
WHERE s.isActive = true
ORDER BY s.name; 