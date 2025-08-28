import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Package, Tag, FileText, DollarSign, Clock, Calendar } from "lucide-react";
import { motion } from "framer-motion";

export default function WarrantyItemForm({ item, categories, onSave, onCancel, isEditing = false }) {
  const [formData, setFormData] = useState(item || {
    item_code: '',
    item_name: '',
    category: '',
    description: '',
    standard_price: '',
    currency: 'HKD',
    warranty_period: '',
    maintenance_frequency: '年度',
    is_active: true
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      standard_price: formData.standard_price ? parseFloat(formData.standard_price) : null,
      warranty_period: formData.warranty_period ? parseInt(formData.warranty_period) : null
    });
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
        <CardHeader className="pb-6">
          <CardTitle className="flex items-center gap-2 text-xl text-slate-800">
            <Package className="w-6 h-6 text-blue-500" />
            {isEditing ? '編輯保固項目' : '新增保固項目'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="item_code" className="flex items-center gap-2 font-medium">
                  <FileText className="w-4 h-4" />
                  項目編號 *
                </Label>
                <Input
                  id="item_code"
                  value={formData.item_code}
                  onChange={(e) => handleChange('item_code', e.target.value)}
                  placeholder="例如: ME001"
                  required
                  className="bg-white/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="item_name" className="flex items-center gap-2 font-medium">
                  <Package className="w-4 h-4" />
                  項目名稱 *
                </Label>
                <Input
                  id="item_name"
                  value={formData.item_name}
                  onChange={(e) => handleChange('item_name', e.target.value)}
                  placeholder="輸入項目名稱"
                  required
                  className="bg-white/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category" className="flex items-center gap-2 font-medium">
                <Tag className="w-4 h-4" />
                項目類別 *
              </Label>
              <Select
                value={formData.category}
                onValueChange={(value) => handleChange('category', value)}
                required
              >
                <SelectTrigger className="bg-white/50">
                  <SelectValue placeholder="選擇項目類別" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="flex items-center gap-2 font-medium">
                <FileText className="w-4 h-4" />
                項目描述
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="詳細描述此保固項目..."
                rows={3}
                className="bg-white/50"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="standard_price" className="flex items-center gap-2 font-medium">
                  <DollarSign className="w-4 h-4" />
                  標準價格
                </Label>
                <div className="flex gap-2">
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => handleChange('currency', value)}
                  >
                    <SelectTrigger className="w-[100px] bg-white/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HKD">HKD</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="CNY">CNY</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    id="standard_price"
                    type="number"
                    value={formData.standard_price}
                    onChange={(e) => handleChange('standard_price', e.target.value)}
                    placeholder="輸入標準價格"
                    className="bg-white/50"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="warranty_period" className="flex items-center gap-2 font-medium">
                  <Calendar className="w-4 h-4" />
                  保固期間 (月)
                </Label>
                <Input
                  id="warranty_period"
                  type="number"
                  value={formData.warranty_period}
                  onChange={(e) => handleChange('warranty_period', e.target.value)}
                  placeholder="例如: 12"
                  className="bg-white/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="maintenance_frequency" className="flex items-center gap-2 font-medium">
                <Clock className="w-4 h-4" />
                維護頻率
              </Label>
              <Select
                value={formData.maintenance_frequency}
                onValueChange={(value) => handleChange('maintenance_frequency', value)}
              >
                <SelectTrigger className="bg-white/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="月度">月度</SelectItem>
                  <SelectItem value="季度">季度</SelectItem>
                  <SelectItem value="半年">半年</SelectItem>
                  <SelectItem value="年度">年度</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="flex-1"
              >
                取消
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                {isEditing ? '更新項目' : '新增項目'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}