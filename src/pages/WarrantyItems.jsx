import React, { useState, useEffect } from "react";
import { WarrantyItem, Category } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2,
  Package, 
  Tag,
  DollarSign,
  Clock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import WarrantyItemForm from "../components/warranty-items/WarrantyItemForm";

export default function WarrantyItems() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('全部');
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [itemData, categoryData] = await Promise.all([
        WarrantyItem.list('-created_date'),
        Category.list()
      ]);
      setItems(itemData);
      setCategories(categoryData);
    } catch (error) {
      console.error("載入資料時發生錯誤:", error);
    }
    setIsLoading(false);
  };

  const handleSave = async (itemData) => {
    try {
      const dataToSave = {
        ...itemData,
        standard_price: itemData.standard_price ? parseFloat(itemData.standard_price) : null,
        warranty_period: itemData.warranty_period ? parseInt(itemData.warranty_period, 10) : null,
      };

      if (editingItem) {
        await WarrantyItem.update(editingItem.id, dataToSave);
      } else {
        await WarrantyItem.create(dataToSave);
      }
      setShowForm(false);
      setEditingItem(null);
      loadData();
    } catch (error) {
      console.error("儲存保固項目時發生錯誤:", error);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDelete = async (item) => {
    try {
      await WarrantyItem.delete(item.id);
      loadData();
    } catch (error) {
      console.error("刪除保固項目時發生錯誤:", error);
    }
  };

  const getCategoryColor = (categoryName) => {
    const colors = [
      "bg-blue-100 text-blue-800 border-blue-200",
      "bg-red-100 text-red-800 border-red-200",
      "bg-yellow-100 text-yellow-800 border-yellow-200",
      "bg-green-100 text-green-800 border-green-200",
      "bg-purple-100 text-purple-800 border-purple-200",
      "bg-orange-100 text-orange-800 border-orange-200",
      "bg-cyan-100 text-cyan-800 border-cyan-200",
      "bg-pink-100 text-pink-800 border-pink-200"
    ];
    const index = categories.findIndex(c => c.name === categoryName);
    return colors[index % colors.length] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = 
      item.item_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.item_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === '全部' || item.category === filterCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {!showForm ? (
          <>
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4"
            >
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">保固項目管理</h1>
                <p className="text-slate-600">管理不同保固工程項目的分類與價格</p>
              </div>
              <Button 
                onClick={() => {
                  setEditingItem(null);
                  setShowForm(true);
                }}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                新增項目
              </Button>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col md:flex-row gap-4 mb-6"
            >
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="搜尋項目名稱、編號或描述..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/80 backdrop-blur-sm border-0 shadow-md"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button
                    variant={filterCategory === '全部' ? 'default' : 'outline'}
                    onClick={() => setFilterCategory('全部')}
                    className={filterCategory === '全部' ? 'bg-blue-600' : ''}
                    size="sm"
                  >
                    全部
                </Button>
                {categories.map(category => (
                  <Button
                    key={category.id}
                    variant={filterCategory === category.name ? 'default' : 'outline'}
                    onClick={() => setFilterCategory(category.name)}
                    className={filterCategory === category.name ? 'bg-blue-600' : ''}
                    size="sm"
                  >
                    {category.name}
                  </Button>
                ))}
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="flex items-center gap-2 text-lg text-slate-800 mb-2">
                              <Package className="w-5 h-5 text-blue-500" />
                              {item.item_name}
                            </CardTitle>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className="text-xs">
                                {item.item_code}
                              </Badge>
                              <Badge className={getCategoryColor(item.category)}>
                                <Tag className="w-3 h-3 mr-1" />
                                {item.category}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(item)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>確認刪除</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    確定要刪除「{item.item_name}」嗎？此操作無法復原。
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>取消</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(item)}>
                                    刪除
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-slate-600 h-10">{item.description}</p>
                        
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-green-600" />
                            <span className="font-bold text-green-600">
                              {item.currency} {item.standard_price?.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Clock className="w-4 h-4" />
                            {item.maintenance_frequency}
                          </div>
                        </div>

                        {item.warranty_period && (
                          <div className="text-sm text-slate-500">
                            保固期間: {item.warranty_period} 個月
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {filteredItems.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg mb-2">
                  {searchTerm ? '找不到符合條件的保固項目' : '尚未新增任何保固項目'}
                </p>
                <p className="text-slate-400">
                  {searchTerm ? '請嘗試其他搜尋條件' : '點選上方按鈕開始新增項目'}
                </p>
              </motion.div>
            )}
          </>
        ) : (
          <WarrantyItemForm
            item={editingItem}
            categories={categories}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingItem(null);
            }}
            isEditing={!!editingItem}
          />
        )}
      </div>
    </div>
  );
}