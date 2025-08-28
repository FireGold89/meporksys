import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, User, Phone, Mail, MapPin, FileText } from "lucide-react";
import { motion } from "framer-motion";

export default function PropertyForm({ property, customers, onSave, onCancel, isEditing = false }) {
  const [formData, setFormData] = useState(property || {
    customer_id: '',
    property_name: '',
    property_code: '',
    address: '',
    contact_person: '',
    contact_phone: '',
    contact_email: '',
    property_type: '商業',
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
            <Building2 className="w-6 h-6 text-blue-500" />
            {isEditing ? '編輯物業資料' : '新增物業'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="customer_id" className="flex items-center gap-2 font-medium">
                <User className="w-4 h-4" />
                所屬客戶 *
              </Label>
              <Select
                value={formData.customer_id}
                onValueChange={(value) => handleChange('customer_id', value)}
                required
              >
                <SelectTrigger className="bg-white/50">
                  <SelectValue placeholder="選擇客戶" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map(customer => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.company_name} ({customer.customer_number})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="property_name" className="flex items-center gap-2 font-medium">
                  <Building2 className="w-4 h-4" />
                  物業名稱 *
                </Label>
                <Input
                  id="property_name"
                  value={formData.property_name}
                  onChange={(e) => handleChange('property_name', e.target.value)}
                  placeholder="例如: 太古廣場第一座"
                  required
                  className="bg-white/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="property_code" className="flex items-center gap-2 font-medium">
                  <FileText className="w-4 h-4" />
                  物業編號
                </Label>
                <Input
                  id="property_code"
                  value={formData.property_code}
                  onChange={(e) => handleChange('property_code', e.target.value)}
                  placeholder="例如: TK001"
                  className="bg-white/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="property_type" className="flex items-center gap-2 font-medium">
                <Building2 className="w-4 h-4" />
                物業類型
              </Label>
              <Select
                value={formData.property_type}
                onValueChange={(value) => handleChange('property_type', value)}
              >
                <SelectTrigger className="bg-white/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="住宅">住宅</SelectItem>
                  <SelectItem value="商業">商業</SelectItem>
                  <SelectItem value="工業">工業</SelectItem>
                  <SelectItem value="辦公室">辦公室</SelectItem>
                  <SelectItem value="其他">其他</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="flex items-center gap-2 font-medium">
                <MapPin className="w-4 h-4" />
                物業地址
              </Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="香港中環金鐘道88號"
                className="bg-white/50"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="contact_person" className="flex items-center gap-2 font-medium">
                  <User className="w-4 h-4" />
                  聯絡人
                </Label>
                <Input
                  id="contact_person"
                  value={formData.contact_person}
                  onChange={(e) => handleChange('contact_person', e.target.value)}
                  placeholder="陳先生"
                  className="bg-white/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_phone" className="flex items-center gap-2 font-medium">
                  <Phone className="w-4 h-4" />
                  聯絡電話
                </Label>
                <Input
                  id="contact_phone"
                  value={formData.contact_phone}
                  onChange={(e) => handleChange('contact_phone', e.target.value)}
                  placeholder="+852 2123 4567"
                  className="bg-white/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_email" className="flex items-center gap-2 font-medium">
                  <Mail className="w-4 h-4" />
                  聯絡郵箱
                </Label>
                <Input
                  id="contact_email"
                  type="email"
                  value={formData.contact_email}
                  onChange={(e) => handleChange('contact_email', e.target.value)}
                  placeholder="property@example.com"
                  className="bg-white/50"
                />
              </div>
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
                placeholder="物業相關資訊..."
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
                {isEditing ? '更新物業' : '新增物業'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}