import React, { useState, useEffect } from "react";
import { Category } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, Tag } from "lucide-react";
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

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState("");

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const data = await Category.list();
    setCategories(data);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    try {
      if (editingCategory) {
        await Category.update(editingCategory.id, { name: newCategoryName });
      } else {
        await Category.create({ name: newCategoryName });
      }
      resetForm();
      loadCategories();
    } catch (error) {
      console.error("儲存類別時發生錯誤:", error);
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setNewCategoryName(category.name);
    setShowForm(true);
  };

  const handleDelete = async (category) => {
    try {
      await Category.delete(category.id);
      loadCategories();
    } catch (error) {
      console.error("刪除類別時發生錯誤:", error);
    }
  };
  
  const resetForm = () => {
      setEditingCategory(null);
      setNewCategoryName("");
      setShowForm(false);
  }

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-2xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-900">項目類別管理</h1>
          <Button onClick={() => {setShowForm(true); setEditingCategory(null); setNewCategoryName('');}} className="bg-blue-600">
            <Plus className="w-4 h-4 mr-2" />
            新增類別
          </Button>
        </motion.div>

        <AnimatePresence>
        {showForm && (
            <motion.div
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                className="mb-8"
            >
                <Card>
                    <CardHeader>
                        <CardTitle>{editingCategory ? '編輯類別' : '新增類別'}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSave} className="flex gap-4">
                            <Input
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                placeholder="輸入類別名稱"
                                required
                            />
                            <Button type="submit">{editingCategory ? '更新' : '儲存'}</Button>
                            <Button type="button" variant="outline" onClick={resetForm}>取消</Button>
                        </form>
                    </CardContent>
                </Card>
            </motion.div>
        )}
        </AnimatePresence>
        
        <div className="space-y-4">
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-white/80">
                  <CardContent className="p-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <Tag className="w-5 h-5 text-blue-500"/>
                        <p className="font-medium">{category.name}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(category)}>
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
                              確定要刪除「{category.name}」嗎？此操作無法復原。
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>取消</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(category)}>
                              刪除
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
        </div>
      </div>
    </div>
  );
}