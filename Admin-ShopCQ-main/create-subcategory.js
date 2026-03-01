const fetch = require('node-fetch');

async function createSubcategory() {
  const url = 'http://localhost:3000/categories/subcategories';
  
  const subcategoryData = {
    name: "trouser",
    categoryId: 1,
    gender: "UNISEX",
    description: "All trousers",
    isActive: true
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'accept': '*/*'
      },
      body: JSON.stringify(subcategoryData)
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Subcategory created successfully!');
      console.log('Response:', result);
    } else {
      const error = await response.text();
      console.error('❌ Error creating subcategory:');
      console.error('Status:', response.status);
      console.error('Response:', error);
    }
  } catch (error) {
    console.error('❌ Network error:', error.message);
  }
}

createSubcategory(); 