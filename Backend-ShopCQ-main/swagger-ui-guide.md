# 🎨 Swagger UI Guide - Backend Data Management

## 📋 **How to Use Swagger UI for Adding Colors**

### **Step 1: Access Swagger UI**
1. Start your NestJS application: `npm run start:dev`
2. Open browser and go to: `http://localhost:3000/api`
3. You'll see the interactive API documentation

### **Step 2: Authentication**
1. Click on the **🔒 Authorize** button at the top
2. Enter your JWT token: `Bearer your-jwt-token-here`
3. Click **Authorize**
4. Close the dialog

### **Step 3: Add Single Color**

#### **Using POST /backend-data/colors**
1. Find the **POST /backend-data/colors** endpoint
2. Click **Try it out**
3. Replace the JSON with your color data:

```json
{
  "name": "Navy Blue",
  "hexCode": "#000080",
  "description": "Deep navy blue for formal wear"
}
```

4. Click **Execute**
5. You'll see the response with the created color

### **Step 4: Add Multiple Colors (Bulk)**

#### **Using POST /backend-data/colors/bulk**
1. Find the **POST /backend-data/colors/bulk** endpoint
2. Click **Try it out**
3. Replace the JSON with multiple colors:

```json
{
  "colors": [
    {
      "name": "Red",
      "hexCode": "#FF0000",
      "description": "Bright red color"
    },
    {
      "name": "Blue",
      "hexCode": "#0000FF",
      "description": "Pure blue color"
    },
    {
      "name": "Green",
      "hexCode": "#00FF00",
      "description": "Bright green color"
    }
  ]
}
```

4. Click **Execute**
5. You'll see the response with all created colors

## 🎯 **Complete Color Collection for Swagger UI**

### **Copy this JSON for Bulk Create:**

```json
{
  "colors": [
    {
      "name": "Red",
      "hexCode": "#FF0000",
      "description": "Bright red color"
    },
    {
      "name": "Blue",
      "hexCode": "#0000FF",
      "description": "Pure blue color"
    },
    {
      "name": "Green",
      "hexCode": "#00FF00",
      "description": "Bright green color"
    },
    {
      "name": "Yellow",
      "hexCode": "#FFFF00",
      "description": "Bright yellow color"
    },
    {
      "name": "Black",
      "hexCode": "#000000",
      "description": "Pure black color"
    },
    {
      "name": "White",
      "hexCode": "#FFFFFF",
      "description": "Pure white color"
    },
    {
      "name": "Navy Blue",
      "hexCode": "#000080",
      "description": "Deep navy blue for formal wear"
    },
    {
      "name": "Burgundy",
      "hexCode": "#800020",
      "description": "Deep red wine color"
    },
    {
      "name": "Olive Green",
      "hexCode": "#808000",
      "description": "Military style olive green"
    },
    {
      "name": "Charcoal Gray",
      "hexCode": "#36454F",
      "description": "Dark gray for professional attire"
    },
    {
      "name": "Coral Pink",
      "hexCode": "#FF7F50",
      "description": "Bright coral pink for summer"
    },
    {
      "name": "Teal",
      "hexCode": "#008080",
      "description": "Blue-green teal color"
    },
    {
      "name": "Purple",
      "hexCode": "#800080",
      "description": "Royal purple color"
    },
    {
      "name": "Orange",
      "hexCode": "#FFA500",
      "description": "Bright orange color"
    },
    {
      "name": "Pastel Pink",
      "hexCode": "#FFB6C1",
      "description": "Soft pastel pink"
    },
    {
      "name": "Pastel Blue",
      "hexCode": "#ADD8E6",
      "description": "Light pastel blue"
    },
    {
      "name": "Pastel Green",
      "hexCode": "#98FB98",
      "description": "Soft pastel green"
    },
    {
      "name": "Pastel Yellow",
      "hexCode": "#FDFD96",
      "description": "Light pastel yellow"
    },
    {
      "name": "Pastel Purple",
      "hexCode": "#E6E6FA",
      "description": "Soft lavender purple"
    },
    {
      "name": "Pastel Orange",
      "hexCode": "#FFB347",
      "description": "Soft pastel orange"
    },
    {
      "name": "Beige",
      "hexCode": "#F5F5DC",
      "description": "Light neutral beige"
    },
    {
      "name": "Taupe",
      "hexCode": "#483C32",
      "description": "Dark neutral taupe"
    },
    {
      "name": "Cream",
      "hexCode": "#FFFDD0",
      "description": "Off-white cream color"
    },
    {
      "name": "Khaki",
      "hexCode": "#C3B091",
      "description": "Military khaki color"
    },
    {
      "name": "Brown",
      "hexCode": "#A52A2A",
      "description": "Classic brown color"
    },
    {
      "name": "Tan",
      "hexCode": "#D2B48C",
      "description": "Light tan color"
    },
    {
      "name": "Maroon",
      "hexCode": "#800000",
      "description": "Dark red maroon color"
    },
    {
      "name": "Indigo",
      "hexCode": "#4B0082",
      "description": "Deep indigo blue"
    },
    {
      "name": "Turquoise",
      "hexCode": "#40E0D0",
      "description": "Bright turquoise color"
    },
    {
      "name": "Magenta",
      "hexCode": "#FF00FF",
      "description": "Bright magenta color"
    },
    {
      "name": "Cyan",
      "hexCode": "#00FFFF",
      "description": "Bright cyan color"
    },
    {
      "name": "Lime",
      "hexCode": "#32CD32",
      "description": "Bright lime green"
    },
    {
      "name": "Silver",
      "hexCode": "#C0C0C0",
      "description": "Metallic silver color"
    },
    {
      "name": "Gold",
      "hexCode": "#FFD700",
      "description": "Metallic gold color"
    },
    {
      "name": "Pink",
      "hexCode": "#FFC0CB",
      "description": "Light pink color"
    },
    {
      "name": "Violet",
      "hexCode": "#EE82EE",
      "description": "Light violet color"
    },
    {
      "name": "Slate Gray",
      "hexCode": "#708090",
      "description": "Medium slate gray"
    },
    {
      "name": "Dark Green",
      "hexCode": "#006400",
      "description": "Dark forest green"
    },
    {
      "name": "Light Blue",
      "hexCode": "#87CEEB",
      "description": "Sky blue color"
    },
    {
      "name": "Hot Pink",
      "hexCode": "#FF69B4",
      "description": "Bright hot pink"
    },
    {
      "name": "Deep Purple",
      "hexCode": "#483D8B",
      "description": "Dark slate blue purple"
    },
    {
      "name": "Light Gray",
      "hexCode": "#D3D3D3",
      "description": "Light gray color"
    },
    {
      "name": "Dark Blue",
      "hexCode": "#00008B",
      "description": "Dark blue color"
    },
    {
      "name": "Light Green",
      "hexCode": "#90EE90",
      "description": "Light green color"
    },
    {
      "name": "Dark Red",
      "hexCode": "#8B0000",
      "description": "Dark red color"
    },
    {
      "name": "Light Yellow",
      "hexCode": "#FFFFE0",
      "description": "Light yellow color"
    },
    {
      "name": "Dark Gray",
      "hexCode": "#A9A9A9",
      "description": "Dark gray color"
    },
    {
      "name": "Light Purple",
      "hexCode": "#E6E6FA",
      "description": "Light purple color"
    },
    {
      "name": "Dark Orange",
      "hexCode": "#FF8C00",
      "description": "Dark orange color"
    },
    {
      "name": "Light Orange",
      "hexCode": "#FFA07A",
      "description": "Light orange color"
    },
    {
      "name": "Dark Pink",
      "hexCode": "#FF1493",
      "description": "Deep pink color"
    },
    {
      "name": "Light Red",
      "hexCode": "#FFB6C1",
      "description": "Light red color"
    },
    {
      "name": "Dark Yellow",
      "hexCode": "#BDB76B",
      "description": "Dark khaki yellow"
    },
    {
      "name": "Light Brown",
      "hexCode": "#DEB887",
      "description": "Light brown color"
    },
    {
      "name": "Dark Brown",
      "hexCode": "#654321",
      "description": "Dark brown color"
    },
    {
      "name": "Light Cyan",
      "hexCode": "#E0FFFF",
      "description": "Light cyan color"
    },
    {
      "name": "Dark Cyan",
      "hexCode": "#008B8B",
      "description": "Dark cyan color"
    },
    {
      "name": "Light Magenta",
      "hexCode": "#FFB6FF",
      "description": "Light magenta color"
    },
    {
      "name": "Dark Magenta",
      "hexCode": "#8B008B",
      "description": "Dark magenta color"
    }
  ]
}
```

## 🔧 **Other Backend Data Endpoints**

### **Fabrics**
- `POST /backend-data/fabrics` - Add single fabric
- `GET /backend-data/fabrics` - Get all fabrics

### **Accessory Types**
- `POST /backend-data/accessory-types` - Add single accessory type
- `GET /backend-data/accessory-types` - Get all accessory types

### **Sizes**
- `POST /backend-data/sizes` - Add single size
- `GET /backend-data/sizes` - Get all sizes

### **All Data**
- `GET /backend-data/all` - Get all backend data at once

## ⚠️ **Important Notes**

1. **Authentication Required**: All endpoints need JWT token
2. **Admin Only**: Create/Update/Delete operations require admin role
3. **Hex Code Format**: Must be 6-digit hex starting with # (e.g., "#FF0000")
4. **Unique Names**: Color names must be unique
5. **Bulk Limit**: Maximum 100 colors per bulk request

## 🎯 **Quick Test**

1. **Get JWT Token**: Login as admin user
2. **Authorize in Swagger**: Use the token
3. **Test Single Color**: Add one color first
4. **Test Bulk Create**: Add multiple colors
5. **Verify**: Use GET endpoints to see added colors

## 🚀 **Tips for Swagger UI**

- **Copy JSON**: Use the provided JSON examples
- **Validate**: Swagger shows validation errors
- **Test Response**: Check the response format
- **Error Handling**: Read error messages carefully
- **Batch Operations**: Use bulk endpoints for multiple items

Now you can easily add all your colors through the Swagger UI! 🎨 