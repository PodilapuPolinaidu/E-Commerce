import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Filter, Search, X } from 'lucide-react';
import BackendDataManager from '../components/BackendDataManager';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const BackendDataDemo: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const filterExamples = [
    {
      title: "Category-Aware Filtering",
      description: "Filters adapt based on selected category",
      examples: [
        {
          category: "Men's Clothing",
          filters: ["Sizes: S, M, L, XL", "Sleeve Types: Full, Half, Sleeveless", "Fit Types: Regular, Slim, Oversized", "Materials: Cotton, Denim, Wool"],
          apiCall: "GET /filters?categoryId=1"
        },
        {
          category: "Accessories",
          filters: ["Accessory Types: Watch, Sunglasses, Bag", "Materials: Leather, Metal, Plastic", "Sizes: Standard"],
          apiCall: "GET /filters?categoryId=4"
        }
      ]
    },
    {
      title: "Subcategory-Aware Filtering",
      description: "Filters become even more specific based on subcategory",
      examples: [
        {
          category: "Men's T-Shirts",
          filters: ["Sleeve Types: Full, Half, Sleeveless", "Fit Types: Regular, Slim, Oversized", "Patterns: Plain, Printed, Striped", "Materials: Cotton, Polyester"],
          apiCall: "GET /filters?categoryId=1&subcategoryId=1"
        },
        {
          category: "Men's Jackets",
          filters: ["Sleeve Types: Full", "Fit Types: Regular, Oversized", "Patterns: Plain, Printed", "Materials: Denim, Polyester, Wool"],
          apiCall: "GET /filters?categoryId=1&subcategoryId=2"
        },
        {
          category: "Women's Dresses",
          filters: ["Sleeve Types: Full, Half, Sleeveless", "Fit Types: Regular, Slim", "Patterns: Plain, Printed, Striped, Floral", "Materials: Cotton, Silk, Polyester"],
          apiCall: "GET /filters?categoryId=2&subcategoryId=3"
        },
        {
          category: "Women's Sweaters",
          filters: ["Sleeve Types: Full", "Fit Types: Regular, Oversized", "Patterns: Plain, Knitted", "Materials: Wool, Cotton, Polyester"],
          apiCall: "GET /filters?categoryId=2&subcategoryId=4"
        },
        {
          category: "Kids T-Shirts",
          filters: ["Sleeve Types: Full, Half", "Fit Types: Regular", "Patterns: Plain, Printed, Cartoon", "Sizes: 2T, 3T, 4T, 5T, 6, 7, 8"],
          apiCall: "GET /filters?categoryId=3&subcategoryId=5"
        },
        {
          category: "Wallets",
          filters: ["Accessory Types: Wallet", "Materials: Leather, Fabric", "Sizes: Standard"],
          apiCall: "GET /filters?categoryId=4&subcategoryId=6"
        }
      ]
    }
  ];

  const apiExamples = [
    {
      title: "Basic Category Filtering",
      description: "Get filter options for a specific category",
      method: "GET",
              url: "/filters?categoryId=1",
      response: {
        success: true,
        categorySpecific: {
          sizes: ["S", "M", "L", "XL"],
          colors: ["Black", "Blue", "White"],
          brands: ["BasicWear", "DenimCo"],
          sleeveTypes: ["full", "half", "sleeveless"],
          fitTypes: ["regular", "slim", "oversized"],
          patterns: ["plain", "printed", "striped"],
          materials: ["Cotton", "Denim", "Polyester"]
        }
      }
    },
    {
      title: "Subcategory-Specific Filtering",
      description: "Get filter options for a specific subcategory",
      method: "GET",
              url: "/filters?categoryId=1&subcategoryId=1",
      response: {
        success: true,
        categorySpecific: {
          sizes: ["S", "M", "L", "XL"],
          colors: ["Black", "Blue", "White"],
          brands: ["BasicWear", "CasualWear"],
          sleeveTypes: ["full", "half", "sleeveless"],
          fitTypes: ["regular", "slim", "oversized"],
          patterns: ["plain", "printed", "striped"],
          materials: ["Cotton", "Polyester"]
        }
      }
    },
    {
      title: "Product Filtering with Category Context",
      description: "Filter products with category-aware filters",
      method: "GET",
              url: "/products?categoryId=1&subcategoryId=1&sleeveType=full&material=Cotton&priceRange=10,50",
      response: {
        success: true,
        products: [
          {
            id: "1",
            productName: "Men's Cotton T-Shirt",
            price: 25,
            categoryId: 1,
            subcategoryId: 1,
            sleeveType: "full",
            material: "Cotton"
          }
        ],
        total: 1
      }
    }
  ];

  const testFiltering = async () => {
    const testCases = [
      { categoryId: 1, subcategoryId: 1, description: "Men's T-Shirts" },
      { categoryId: 1, subcategoryId: 2, description: "Men's Jackets" },
      { categoryId: 2, subcategoryId: 3, description: "Women's Dresses" },
      { categoryId: 4, subcategoryId: 6, description: "Wallets" }
    ];

    console.log('🧪 Testing Subcategory-Aware Filtering...');
    
    for (const testCase of testCases) {
      try {
        const url = `http://localhost:3000/filters?categoryId=${testCase.categoryId}${testCase.subcategoryId ? `&subcategoryId=${testCase.subcategoryId}` : ''}`;
        console.log(`\n🔍 Testing ${testCase.description}:`, url);
        
        const response = await fetch(url);
        const data = await response.json();
        
        console.log('✅ Response:', data);
        
        if (data.categorySpecific) {
          console.log('📊 Available filters:');
          Object.entries(data.categorySpecific).forEach(([key, value]) => {
            console.log(`  ${key}:`, value);
          });
        }
      } catch (error) {
        console.error(`❌ Error testing ${testCase.description}:`, error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Subcategory-Aware Filtering Demo
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Advanced filtering system that adapts based on both category and subcategory
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="examples">Filter Examples</TabsTrigger>
            <TabsTrigger value="api">API Examples</TabsTrigger>
            <TabsTrigger value="management">Data Management</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    🎯 Category-Aware Filtering
                  </CardTitle>
                  <CardDescription>
                    Filters automatically adapt based on the selected category
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-semibold text-green-600">Men's Clothing</h4>
                      <p className="text-sm text-gray-600">Shows: Sizes, Sleeve Types, Fit Types, Clothing Materials</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-600">Accessories</h4>
                      <p className="text-sm text-gray-600">Shows: Accessory Types, Accessory Materials, Standard Sizes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    🔍 Subcategory-Aware Filtering
                  </CardTitle>
                  <CardDescription>
                    Filters become even more specific based on subcategory
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-semibold text-purple-600">T-Shirts</h4>
                      <p className="text-sm text-gray-600">Shows: Cotton/Polyester, Full/Half/Sleeveless, Plain/Printed/Striped</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-orange-600">Jackets</h4>
                      <p className="text-sm text-gray-600">Shows: Denim/Polyester/Wool, Full Sleeve, Plain/Printed</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>🚀 Key Features</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="text-2xl mb-2">🎯</div>
                    <h3 className="font-semibold">Smart Filtering</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Only relevant filters are shown based on category and subcategory
                    </p>
                  </div>
                  <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="text-2xl mb-2">⚡</div>
                    <h3 className="font-semibold">Real-time Updates</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Filters update automatically when category or subcategory changes
                    </p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div className="text-2xl mb-2">🔧</div>
                    <h3 className="font-semibold">Easy Management</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Manage filter options through the backend data management interface
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>🧪 Test the Filtering</CardTitle>
                <CardDescription>
                  Click the button below to test the subcategory-aware filtering in the console
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={testFiltering} className="w-full">
                  Test Subcategory-Aware Filtering
                </Button>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                  Open browser console to see the test results
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="examples" className="space-y-6">
            {filterExamples.map((section, sectionIndex) => (
              <Card key={sectionIndex}>
                <CardHeader>
                  <CardTitle>{section.title}</CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {section.examples.map((example, exampleIndex) => (
                      <div key={exampleIndex} className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-800">
                        <h4 className="font-semibold text-lg mb-2">{example.category}</h4>
                        <div className="space-y-2 mb-3">
                          {example.filters.map((filter, filterIndex) => (
                            <Badge key={filterIndex} variant="secondary" className="mr-1">
                              {filter}
                            </Badge>
                          ))}
                        </div>
                        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded text-sm font-mono">
                          {example.apiCall}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="api" className="space-y-6">
            {apiExamples.map((example, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle>{example.title}</CardTitle>
                  <CardDescription>{example.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">Request:</h4>
                      <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded">
                        <span className="text-blue-600 font-mono">{example.method}</span>
                        <span className="text-gray-600 dark:text-gray-300 font-mono ml-2">{example.url}</span>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Response:</h4>
                      <pre className="bg-gray-100 dark:bg-gray-700 p-3 rounded text-sm overflow-x-auto">
                        {JSON.stringify(example.response, null, 2)}
                      </pre>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="management">
            <BackendDataManager isAdmin={true} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default BackendDataDemo; 