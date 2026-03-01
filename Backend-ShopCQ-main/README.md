# E-Commerce Backend API

A production-ready, scalable NestJS + MySQL backend for a multi-category E-Commerce platform selling clothing and accessories.

## 🚀 Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **User Management**: Registration, login, profile management, address management
- **Product Management**: Categories, subcategories, products with sizes, colors, images
- **Shopping Cart & Wishlist**: Add/remove items, view cart/wishlist
- **Order Management**: Place orders, track status, order history
- **Coupon System**: Percentage and flat discounts with usage limits
- **Admin Dashboard**: Sales reports, user management, inventory alerts
- **CMS Pages**: About us, terms, policies content management
- **Backend Data Management**: Colors, fabrics, accessory types, sizes with CRUD operations
- **File Upload**: Local server image storage for products
- **API Documentation**: Swagger/OpenAPI documentation
- **Security**: Input validation, rate limiting, CORS, helmet

## 🛠️ Tech Stack

- **Framework**: NestJS (TypeScript)
- **Database**: MySQL
- **ORM**: TypeORM
- **Authentication**: JWT + Passport
- **Validation**: class-validator + class-transformer
- **Documentation**: Swagger/OpenAPI
- **File Upload**: Multer
- **Security**: bcrypt, helmet, rate limiting

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ecommerce-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your database credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   DB_DATABASE=ecommerce_db
   JWT_SECRET=your-super-secret-jwt-key
   ```

4. **Database Setup**
   ```bash
   # Create MySQL database
   mysql -u root -p
   CREATE DATABASE ecommerce_db;
   ```

5. **Run Migrations**
   ```bash
   npm run migration:run
   ```

6. **Start the application**
   ```bash
   # Development
   npm run start:dev
   
   # Production
   npm run build
   npm run start:prod
   ```

## 📚 API Documentation

Once the application is running, visit:
- **Swagger UI**: http://localhost:3000/api
- **API Base URL**: http://localhost:3000

## 🔐 Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 📁 Project Structure

```
src/
├── common/                 # Shared utilities, guards, decorators
│   ├── decorators/        # Custom decorators
│   ├── enums/            # Enum definitions
│   └── guards/           # Authentication & authorization guards
├── modules/              # Feature modules
│   ├── auth/             # Authentication module
│   ├── users/            # User management
│   ├── categories/       # Category & subcategory management
│   ├── products/         # Product management
│   ├── orders/           # Order management
│   ├── cart/             # Shopping cart
│   ├── wishlist/         # Wishlist management
│   ├── coupons/          # Coupon system
│   ├── admin/            # Admin dashboard
│   └── cms/              # Content management
├── config/               # Configuration files
└── main.ts              # Application entry point
```

## 🗄️ Database Schema

### Core Tables
- **users**: User accounts and profiles
- **addresses**: User delivery addresses
- **categories**: Product categories
- **subcategories**: Product subcategories with gender classification
- **products**: Product details with sizes, colors, images
- **orders**: Order information
- **order_items**: Individual items in orders
- **payments**: Payment tracking
- **cart_items**: Shopping cart items
- **wishlist_items**: Wishlist items
- **coupons**: Discount coupons
- **cms_pages**: Content management pages

## 🔧 Available Scripts

- `npm run start:dev` - Start development server with hot reload
- `npm run build` - Build the application
- `npm run start:prod` - Start production server
- `npm run test` - Run tests
- `npm run migration:generate` - Generate new migration
- `npm run migration:run` - Run pending migrations
- `npm run migration:revert` - Revert last migration

## 🛡️ Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Role-based Access**: Admin and User role distinction
- **Input Validation**: DTO validation with class-validator
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS**: Cross-origin resource sharing configuration
- **Helmet**: Security headers
- **File Upload Security**: File type and size validation

## 📊 Admin Features

- **Dashboard**: Sales summary, revenue, user count
- **User Management**: Block/unblock users, view user details
- **Product Management**: CRUD operations for products
- **Order Management**: View all orders, update status
- **Inventory Alerts**: Low stock notifications
- **Sales Reports**: Export orders and sales data
- **Coupon Management**: Create and manage discount coupons

## 🚀 Deployment

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Configure production database
- [ ] Set strong JWT secret
- [ ] Configure CORS origins
- [ ] Set up file upload directory
- [ ] Configure rate limiting
- [ ] Set up logging
- [ ] Configure SSL/TLS

### Docker Deployment
```bash
# Build Docker image
docker build -t ecommerce-backend .

# Run container
docker run -p 3000:3000 ecommerce-backend
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the API documentation at `/api`

## 🔄 API Endpoints Overview

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login

### Users
- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update profile
- `GET /users/addresses` - Get user addresses
- `POST /users/addresses` - Add new address

### Categories
- `GET /categories` - Get all categories
- `GET /categories/:id/subcategories` - Get subcategories

### Products
- `GET /products` - Get products with filters
- `GET /products/:id` - Get product details
- `POST /products` - Create product (Admin)
- `PUT /products/:id` - Update product (Admin)

### Cart
- `GET /cart` - Get cart items
- `POST /cart` - Add to cart
- `DELETE /cart/:id` - Remove from cart

### Orders
- `POST /orders` - Place order
- `GET /orders` - Get user orders
- `GET /orders/:id` - Get order details

### Admin
- `GET /admin/dashboard` - Admin dashboard
- `GET /admin/users` - Get all users
- `GET /admin/orders` - Get all orders
- `POST /admin/coupons` - Create coupon

### CMS
- `GET /cms/pages` - Get CMS pages
- `GET /cms/pages/:slug` - Get page by slug 

### Backend Data Management
- `GET /backend-data/all` - Get all backend data (colors, fabrics, accessory types, sizes)
- `GET /backend-data/colors` - Get all active colors
- `POST /backend-data/colors` - Create new color (Admin)
- `GET /backend-data/colors/:id` - Get color by ID
- `PATCH /backend-data/colors/:id` - Update color (Admin)
- `DELETE /backend-data/colors/:id` - Delete color (Admin)
- `GET /backend-data/fabrics` - Get all active fabrics
- `POST /backend-data/fabrics` - Create new fabric (Admin)
- `GET /backend-data/fabrics/:id` - Get fabric by ID
- `PATCH /backend-data/fabrics/:id` - Update fabric (Admin)
- `DELETE /backend-data/fabrics/:id` - Delete fabric (Admin)
- `GET /backend-data/accessory-types` - Get all active accessory types
- `POST /backend-data/accessory-types` - Create new accessory type (Admin)
- `GET /backend-data/accessory-types/:id` - Get accessory type by ID
- `PATCH /backend-data/accessory-types/:id` - Update accessory type (Admin)
- `DELETE /backend-data/accessory-types/:id` - Delete accessory type (Admin)
- `GET /backend-data/sizes` - Get all active sizes
- `POST /backend-data/sizes` - Create new size (Admin)
- `GET /backend-data/sizes/:id` - Get size by ID
- `PATCH /backend-data/sizes/:id` - Update size (Admin)
- `DELETE /backend-data/sizes/:id` - Delete size (Admin)"# Backend-ShopCQ" 
