import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { backendDataAPI } from '../api';

interface ApiTestData {
  colors: any[];
  fabrics: any[];
  accessoryTypes: any[];
  sizes: any[];
  fitTypes: any[];
  sleeveTypes: any[];
  patterns: any[];
  loading: boolean;
  error: string | null;
}

const ApiTest: React.FC = () => {
  const [data, setData] = useState<ApiTestData>({
    colors: [],
    fabrics: [],
    accessoryTypes: [],
    sizes: [],
    fitTypes: [],
    sleeveTypes: [],
    patterns: [],
    loading: false,
    error: null
  });

  const fetchData = async () => {
    try {
      setData(prev => ({ ...prev, loading: true, error: null }));
      console.log('🔍 Testing API integration...');
      
      const backendData = await backendDataAPI.getAll();
      console.log('📦 API Response:', backendData);
      
      setData({
        colors: backendData.colors || [],
        fabrics: backendData.fabrics || [],
        accessoryTypes: backendData.accessoryTypes || [],
        sizes: backendData.sizes || [],
        fitTypes: backendData.fitTypes || [],
        sleeveTypes: backendData.sleeveTypes || [],
        patterns: backendData.patterns || [],
        loading: false,
        error: null
      });
    } catch (error) {
      console.error('❌ API Test failed:', error);
      setData(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }));
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const renderDataSection = (title: string, items: any[], color: string) => (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{title}</span>
          <Badge variant="secondary">{items.length} items</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {items.map((item) => (
              <div key={item.id} className={`p-2 rounded border-l-4 ${color} bg-gray-50 dark:bg-gray-800`}>
                <div className="font-medium text-sm">{item.name}</div>
                {item.description && (
                  <div className="text-xs text-gray-600 dark:text-gray-400">{item.description}</div>
                )}
                {item.hexCode && (
                  <div className="flex items-center gap-2 mt-1">
                    <div 
                      className="w-4 h-4 rounded border"
                      style={{ backgroundColor: item.hexCode }}
                    />
                    <span className="text-xs">{item.hexCode}</span>
                  </div>
                )}
                <div className="text-xs text-gray-500 mt-1">
                  {item.isActive ? (
                    <Badge variant="default" className="text-xs">Active</Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">Inactive</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No {title.toLowerCase()} found</p>
        )}
      </CardContent>
    </Card>
  );

  if (data.loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin h-10 w-10 border-2 border-pink-500 border-b-transparent rounded-full mx-auto" />
            <p className="mt-4 text-gray-600 dark:text-gray-300">Testing API integration...</p>
          </div>
        </div>
      </div>
    );
  }

  if (data.error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-red-600">API Test Failed</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-red-500 mb-4">{data.error}</p>
              <Button onClick={fetchData}>Retry</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            API Integration Test
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Testing real backend API integration for filtering
          </p>
          <Button onClick={fetchData} className="mt-4">
            Refresh Data
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {renderDataSection('Colors', data.colors, 'border-blue-500')}
          {renderDataSection('Fabrics', data.fabrics, 'border-green-500')}
          {renderDataSection('Accessory Types', data.accessoryTypes, 'border-purple-500')}
          {renderDataSection('Sizes', data.sizes, 'border-orange-500')}
          {renderDataSection('Fit Types', data.fitTypes, 'border-red-500')}
          {renderDataSection('Sleeve Types', data.sleeveTypes, 'border-yellow-500')}
          {renderDataSection('Patterns', data.patterns, 'border-pink-500')}
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>API Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{data.colors.length}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">Colors</div>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{data.fabrics.length}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">Fabrics</div>
              </div>
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{data.accessoryTypes.length}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">Accessory Types</div>
              </div>
              <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{data.sizes.length}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">Sizes</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ApiTest; 