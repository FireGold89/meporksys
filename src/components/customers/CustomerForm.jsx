
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { User, Building, Phone, Mail, MapPin, FileText } from "lucide-react";
import { motion } from "framer-motion";

export default function CustomerForm({ customer, onSave, onCancel, isEditing = false }) {
  const [formData, setFormData] = useState(customer || {
    customer_number: '',
    company_name: '',
    contact_person: '',
    phone: '',
    email: '',
    address: '',
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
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
            <Building className="w-6 h-6 text-blue-500" />
            {isEditing ? '編輯客戶資料' : '新增客戶'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="customer_number" className="flex items-center gap-2 font-medium">
                  <FileText className="w-4 h-4" />
                  客戶編號 *
                </Label>
                <Input
                  id="customer_number"
                  value={formData.customer_number}
                  onChange={(e) => handleChange('customer_number', e.target.value)}
                  placeholder="例如: HK001"
                  required
                  className="bg-white/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company_name" className="flex items-center gap-2 font-medium">
                  <Building className="w-4 h-4" />
                  公司名稱 *
                </Label>
                <Input
                  id="company_name"
                  value={formData.company_name}
                  onChange={(e) => handleChange('company_name', e.target.value)}
                  placeholder="輸入公司中文或英文名稱"
                  required
                  className="bg-white/50"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="contact_person" className="flex items-center gap-2 font-medium">
                  <User className="w-4 h-4" />
                  聯絡人 *
                </Label>
                <Input
                  id="contact_person"
                  value={formData.contact_person}
                  onChange={(e) => handleChange('contact_person', e.target.value)}
                  placeholder="例如: 陳先生 / Mr. Chan"
                  required
                  className="bg-white/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2 font-medium">
                  <Phone className="w-4 h-4" />
                  電話號碼
                </Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="例如: +852 2123 4567"
                  className="bg-white/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2 font-medium">
                <Mail className="w-4 h-4" />
                電子郵件
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="example@company.com"
                className="bg-white/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="flex items-center gap-2 font-medium">
                <MapPin className="w-4 h-4" />
                地址
              </Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="輸入公司地址"
                className="bg-white/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes" className="flex items-center gap-2 font-medium">
                <FileText className="w-4 h-4" />
                備註
              </Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="其他相關資訊..."
                rows={3}
                className="bg-white/50"
              />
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
                {isEditing ? '更新客戶' : '新增客戶'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
