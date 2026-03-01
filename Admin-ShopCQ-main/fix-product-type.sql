-- Product Type Fix Script (SQL Version)
-- This script identifies and fixes products with mismatched fields for their product type

-- ========================================
-- STEP 1: IDENTIFY ISSUES (DRY RUN)
-- ========================================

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
         OR material IS NOT NULL AND material != '');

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
         OR colorIds IS NOT NULL AND colorIds != '');

-- ========================================
-- STEP 2: QUICK FIX FOR PRODUCT ID 17
-- ========================================

-- Fix product ID 17 specifically (remove accessory fields from clothing product)
UPDATE products 
SET 
    accessoryType = NULL,
    material = NULL
WHERE id = 17 AND productType = 'clothing';

-- ========================================
-- STEP 3: FIX ALL CLOTHING PRODUCTS
-- ========================================

-- Remove accessory fields from CLOTHING products
UPDATE products 
SET 
    accessoryType = NULL,
    material = NULL
WHERE productType = 'clothing' 
    AND (accessoryType IS NOT NULL AND accessoryType != '' 
         OR material IS NOT NULL AND material != '');

-- ========================================
-- STEP 4: FIX ALL ACCESSORY PRODUCTS
-- ========================================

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
         OR colorIds IS NOT NULL AND colorIds != '');

-- ========================================
-- STEP 5: VERIFICATION
-- ========================================

-- Verify all products follow the rules
SELECT 
    productType,
    COUNT(*) as total_products,
    SUM(CASE WHEN productType = 'clothing' AND (accessoryType IS NOT NULL OR material IS NOT NULL) THEN 1 ELSE 0 END) as clothing_with_accessory_fields,
    SUM(CASE WHEN productType = 'accessories' AND (fabricId IS NOT NULL OR sleeveTypeId IS NOT NULL OR fitTypeId IS NOT NULL OR patternId IS NOT NULL OR sizeIds IS NOT NULL OR colorIds IS NOT NULL) THEN 1 ELSE 0 END) as accessories_with_clothing_fields
FROM products 
GROUP BY productType;

-- Show final status
SELECT 
    'CLOTHING Products' as category,
    COUNT(*) as total,
    SUM(CASE WHEN accessoryType IS NOT NULL OR material IS NOT NULL THEN 1 ELSE 0 END) as with_wrong_fields
FROM products WHERE productType = 'clothing'
UNION ALL
SELECT 
    'ACCESSORY Products' as category,
    COUNT(*) as total,
    SUM(CASE WHEN fabricId IS NOT NULL OR sleeveTypeId IS NOT NULL OR fitTypeId IS NOT NULL OR patternId IS NOT NULL OR sizeIds IS NOT NULL OR colorIds IS NOT NULL THEN 1 ELSE 0 END) as with_wrong_fields
FROM products WHERE productType = 'accessories'; 