import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { backendDataAPI, Color, Fabric, AccessoryType, Size, FitType, SleeveType, Pattern } from '../api';

interface BackendDataManagerProps {
  isAdmin?: boolean;
}

const BackendDataManager: React.FC<BackendDataManagerProps> = ({ isAdmin = false }) => {
  const [activeTab, setActiveTab] = useState('colors');
  const [data, setData] = useState<{
    colors: Color[];
    fabrics: Fabric[];
    accessoryTypes: AccessoryType[];
    sizes: Size[];
    fitTypes: FitType[];
    sleeveTypes: SleeveType[];
    patterns: Pattern[];
  }>({
    colors: [],
    fabrics: [],
    accessoryTypes: [],
    sizes: [],
    fitTypes: [],
    sleeveTypes: [],
    patterns: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states for creating new items
  const [newItem, setNewItem] = useState<{
    name: string;
    description?: string;
    hexCode?: string;
    category?: string;
  }>({
    name: '',
    description: '',
    hexCode: '',
    category: ''
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      const backendData = await backendDataAPI.getAll();
      setData(backendData);
    } catch (err) {
      console.error('Failed to fetch backend data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newItem.name.trim()) return;

    try {
      const itemData = {
        name: newItem.name.trim(),
        isActive: true,
        ...(newItem.description && { description: newItem.description.trim() }),
        ...(newItem.hexCode && { hexCode: newItem.hexCode.trim() }),
        ...(newItem.category && { category: newItem.category.trim() })
      };

      switch (activeTab) {
        case 'colors':
          await backendDataAPI.colors.create(itemData);
          break;
        case 'fabrics':
          await backendDataAPI.fabrics.create(itemData);
          break;
        case 'accessoryTypes':
          await backendDataAPI.accessoryTypes.create(itemData);
          break;
        case 'sizes':
          await backendDataAPI.sizes.create(itemData);
          break;
        case 'fitTypes':
          await backendDataAPI.fitTypes.create(itemData);
          break;
        case 'sleeveTypes':
          await backendDataAPI.sleeveTypes.create(itemData);
          break;
        case 'patterns':
          await backendDataAPI.patterns.create(itemData);
          break;
      }

      setNewItem({ name: '', description: '', hexCode: '', category: '' });
      fetchAllData();
    } catch (err) {
      console.error('Failed to create item:', err);
      setError('Failed to create item');
    }
  };

  const handleToggleActive = async (id: number, isActive: boolean) => {
    try {
      switch (activeTab) {
        case 'colors':
          await backendDataAPI.colors.update(id, { isActive });
          break;
        case 'fabrics':
          await backendDataAPI.fabrics.update(id, { isActive });
          break;
        case 'accessoryTypes':
          await backendDataAPI.accessoryTypes.update(id, { isActive });
          break;
        case 'sizes':
          await backendDataAPI.sizes.update(id, { isActive });
          break;
        case 'fitTypes':
          await backendDataAPI.fitTypes.update(id, { isActive });
          break;
        case 'sleeveTypes':
          await backendDataAPI.sleeveTypes.update(id, { isActive });
          break;
        case 'patterns':
          await backendDataAPI.patterns.update(id, { isActive });
          break;
      }
      fetchAllData();
    } catch (err) {
      console.error('Failed to update item:', err);
      setError('Failed to update item');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      switch (activeTab) {
        case 'colors':
          await backendDataAPI.colors.delete(id);
          break;
        case 'fabrics':
          await backendDataAPI.fabrics.delete(id);
          break;
        case 'accessoryTypes':
          await backendDataAPI.accessoryTypes.delete(id);
          break;
        case 'sizes':
          await backendDataAPI.sizes.delete(id);
          break;
        case 'fitTypes':
          await backendDataAPI.fitTypes.delete(id);
          break;
        case 'sleeveTypes':
          await backendDataAPI.sleeveTypes.delete(id);
          break;
        case 'patterns':
          await backendDataAPI.patterns.delete(id);
          break;
      }
      fetchAllData();
    } catch (err) {
      console.error('Failed to delete item:', err);
      setError('Failed to delete item');
    }
  };

  const renderItemList = (items: any[]) => {
    return (
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {items.map((item) => (
          <Card key={item.id} className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {activeTab === 'colors' && item.hexCode && (
                  <div 
                    className="w-4 h-4 rounded border"
                    style={{ backgroundColor: item.hexCode }}
                  />
                )}
                <div>
                  <p className="font-medium">{item.name}</p>
                  {item.description && (
                    <p className="text-sm text-gray-500">{item.description}</p>
                  )}
                  {item.category && (
                    <Badge variant="secondary" className="text-xs">{item.category}</Badge>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant={item.isActive ? "default" : "secondary"}>
                  {item.isActive ? "Active" : "Inactive"}
                </Badge>
                {isAdmin && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleActive(item.id, !item.isActive)}
                    >
                      {item.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Backend Data Management</CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Backend Data Management</CardTitle>
          <CardDescription className="text-red-500">{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={fetchAllData}>Retry</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Backend Data Management</CardTitle>
        <CardDescription>
          Manage colors, fabrics, sizes, and other product attributes
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="colors">Colors</TabsTrigger>
            <TabsTrigger value="fabrics">Fabrics</TabsTrigger>
            <TabsTrigger value="accessoryTypes">Accessories</TabsTrigger>
            <TabsTrigger value="sizes">Sizes</TabsTrigger>
            <TabsTrigger value="fitTypes">Fit Types</TabsTrigger>
            <TabsTrigger value="sleeveTypes">Sleeve Types</TabsTrigger>
            <TabsTrigger value="patterns">Patterns</TabsTrigger>
          </TabsList>

          <TabsContent value="colors" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="color-name">Color Name</Label>
                <Input
                  id="color-name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g., Navy Blue"
                />
              </div>
              <div>
                <Label htmlFor="color-hex">Hex Code</Label>
                <Input
                  id="color-hex"
                  value={newItem.hexCode}
                  onChange={(e) => setNewItem({ ...newItem, hexCode: e.target.value })}
                  placeholder="e.g., #000080"
                />
              </div>
            </div>
            <Button onClick={handleCreate}>Add Color</Button>
            {renderItemList(data.colors)}
          </TabsContent>

          <TabsContent value="fabrics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fabric-name">Fabric Name</Label>
                <Input
                  id="fabric-name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g., Cotton"
                />
              </div>
              <div>
                <Label htmlFor="fabric-description">Description</Label>
                <Input
                  id="fabric-description"
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="e.g., Natural cotton fabric"
                />
              </div>
            </div>
            <Button onClick={handleCreate}>Add Fabric</Button>
            {renderItemList(data.fabrics)}
          </TabsContent>

          <TabsContent value="accessoryTypes" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="accessory-name">Accessory Type</Label>
                <Input
                  id="accessory-name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g., Watch"
                />
              </div>
              <div>
                <Label htmlFor="accessory-description">Description</Label>
                <Input
                  id="accessory-description"
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="e.g., Timepiece accessory"
                />
              </div>
            </div>
            <Button onClick={handleCreate}>Add Accessory Type</Button>
            {renderItemList(data.accessoryTypes)}
          </TabsContent>

          <TabsContent value="sizes" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="size-name">Size</Label>
                <Input
                  id="size-name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g., M"
                />
              </div>
              <div>
                <Label htmlFor="size-category">Category</Label>
                <Input
                  id="size-category"
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  placeholder="e.g., Clothing"
                />
              </div>
            </div>
            <Button onClick={handleCreate}>Add Size</Button>
            {renderItemList(data.sizes)}
          </TabsContent>

          <TabsContent value="fitTypes" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fit-name">Fit Type</Label>
                <Input
                  id="fit-name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g., Regular"
                />
              </div>
              <div>
                <Label htmlFor="fit-description">Description</Label>
                <Input
                  id="fit-description"
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="e.g., Standard fit"
                />
              </div>
            </div>
            <Button onClick={handleCreate}>Add Fit Type</Button>
            {renderItemList(data.fitTypes)}
          </TabsContent>

          <TabsContent value="sleeveTypes" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sleeve-name">Sleeve Type</Label>
                <Input
                  id="sleeve-name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g., Full Sleeve"
                />
              </div>
              <div>
                <Label htmlFor="sleeve-description">Description</Label>
                <Input
                  id="sleeve-description"
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="e.g., Long sleeve covering entire arm"
                />
              </div>
            </div>
            <Button onClick={handleCreate}>Add Sleeve Type</Button>
            {renderItemList(data.sleeveTypes)}
          </TabsContent>

          <TabsContent value="patterns" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="pattern-name">Pattern</Label>
                <Input
                  id="pattern-name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g., Striped"
                />
              </div>
              <div>
                <Label htmlFor="pattern-description">Description</Label>
                <Input
                  id="pattern-description"
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="e.g., Vertical stripes pattern"
                />
              </div>
            </div>
            <Button onClick={handleCreate}>Add Pattern</Button>
            {renderItemList(data.patterns)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default BackendDataManager; 