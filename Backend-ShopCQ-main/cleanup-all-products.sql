-- =====================================================
-- PRODUCT DATABASE CLEANUP SCRIPT
-- This script cleans up all products by removing fields
-- that are not required for their respective product types
-- =====================================================

-- =====================================================
-- STEP 1: Fix all ACCESSORY products
-- Remove clothing-specific fields from accessory products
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
-- STEP 2: Fix all CLOTHING products  
-- Remove accessory-specific fields from clothing products
-- =====================================================

UPDATE products SET 
  accessoryType = NULL,
  material = NULL,
  accessoryColor = NULL,
  warrantyPeriod = NULL
WHERE productType = 'clothing';

-- =====================================================
-- STEP 3: Fix products that are incorrectly categorized
-- =====================================================

-- Fix products marked as 'clothing' but have accessory characteristics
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

-- Fix products marked as 'accessory' but have clothing characteristics
UPDATE products SET 
  productType = 'clothing',
  accessoryType = NULL,
  material = NULL,
  accessoryColor = NULL,
  warrantyPeriod = NULL
WHERE productType = 'accessory' 
  AND (fabricId IS NOT NULL OR sleeveTypeId IS NOT NULL OR fitTypeId IS NOT NULL OR patternId IS NOT NULL);

-- =====================================================
-- STEP 4: Verification queries
-- =====================================================

-- Check for any remaining inconsistencies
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
-- STEP 5: Summary report
-- =====================================================

SELECT 
  productType,
  COUNT(*) as total_products,
  COUNT(CASE WHEN fabricId IS NOT NULL THEN 1 END) as with_fabric,
  COUNT(CASE WHEN accessoryType IS NOT NULL THEN 1 END) as with_accessory_type,
  COUNT(CASE WHEN material IS NOT NULL THEN 1 END) as with_material
FROM products 
GROUP BY productType;

-- =====================================================
-- STEP 6: Individual product fix (for specific cases)
-- =====================================================

-- Fix product ID 17 specifically (headphones)
UPDATE products SET 
  productType = 'accessory',
  fabricId = NULL,
  sleeveTypeId = NULL,
  fitTypeId = NULL,
  patternId = NULL,
  sizeIds = NULL,
  colorIds = NULL
WHERE id = 17; 