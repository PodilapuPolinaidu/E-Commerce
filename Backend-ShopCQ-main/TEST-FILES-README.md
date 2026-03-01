# 🧪 Test Files for E-Commerce API

This directory contains test files that you can use to test the file upload functionality of the E-Commerce API.

## 📁 Available Test Files

### 1. **sample-products.csv**
- **Purpose**: Test bulk product upload functionality
- **Content**: Sample product data in CSV format
- **Access**: `http://localhost:3000/test-files/sample-products.csv`

### 2. **sample-image-1.txt** & **sample-image-2.txt**
- **Purpose**: Test image upload functionality (placeholder files)
- **Content**: Text files that can be used as image placeholders
- **Access**: 
  - `http://localhost:3000/test-files/sample-image-1.txt`
  - `http://localhost:3000/test-files/sample-image-2.txt`

### 3. **test-upload.html**
- **Purpose**: Interactive HTML page for testing uploads
- **Features**: Forms for single product creation, bulk upload, and image-only upload
- **Access**: `http://localhost:3000/test-files/test-upload.html`

### 4. **test-cart-wishlist.html**
- **Purpose**: Interactive HTML page for testing cart and wishlist functionality
- **Features**: Complete cart and wishlist management with authentication
- **Access**: `http://localhost:3000/test-files/test-cart-wishlist.html`

## 🚀 How to Use

### Option 1: Use the HTML Test Pages
1. **For Uploads**: Open `http://localhost:3000/test-files/test-upload.html` in your browser
2. **For Cart/Wishlist**: Open `http://localhost:3000/test-files/test-cart-wishlist.html` in your browser
3. Fill out the forms and test different scenarios
4. View results directly in the browser

### Option 2: Use Swagger UI
1. Go to `http://localhost:3000/api`
2. Navigate to the relevant sections:
   - **Products**: For file uploads
   - **Cart**: For cart management
   - **Wishlist**: For wishlist management
3. Use the file upload endpoints with the test files

### Option 3: Use Postman or curl
1. Download the test files from the URLs above
2. Use them in your API testing tool

## 📝 For Real Testing

To test with actual images:
1. Replace the `.txt` files with real image files (JPG, PNG, WebP)
2. Make sure images are under 5MB each
3. Use the same filenames or update your test scripts

## 🔗 Quick Links

- **API Documentation**: `http://localhost:3000/api`
- **Test Files Directory**: `http://localhost:3000/test-files/`
- **Uploads Directory**: `http://localhost:3000/uploads/`

## 📋 Test Scenarios

### File Upload Testing:
1. **Single Product Creation**: Create a product with images
2. **Bulk Upload**: Upload multiple products via CSV
3. **Image Upload Only**: Upload images without product data
4. **Multiple Images**: Test uploading multiple images at once
5. **File Validation**: Test with invalid file types/sizes

### Cart & Wishlist Testing:
1. **Authentication**: Test JWT token validation
2. **Add to Cart**: Add products with quantity, size, color
3. **View Cart**: Get cart items with product details
4. **Update Cart**: Modify quantities and attributes
5. **Remove from Cart**: Delete specific items
6. **Cart Summary**: Get totals and item counts
7. **Add to Wishlist**: Save products for later
8. **View Wishlist**: Get wishlist items
9. **Move to Cart**: Transfer wishlist items to cart
10. **Clear Operations**: Remove all items at once

## 🔐 Authentication Required

For cart and wishlist operations, you need a valid JWT token:
1. Register a user: `POST /auth/register`
2. Login: `POST /auth/login`
3. Copy the JWT token from the response
4. Use the token in the test page or API calls 