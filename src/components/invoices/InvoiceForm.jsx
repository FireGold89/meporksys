
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Receipt, User, Shield, FileText, Calendar, DollarSign } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function InvoiceForm({ invoice, customers, warranties, onSave, onCancel, isEditing = false }) {
  const [formData, setFormData] = useState(invoice || {
    customer_id: '',
    project_id: '', // Added project_id
    warranty_id: '',
    invoice_number: '',
    issue_date: format(new Date(), 'yyyy-MM-dd'),
    due_date: '',
    amount: '',
    currency: 'HKD', // Added currency field with default HKD
    description: '',
    status: '未付款'
  });
  
  const [filteredWarranties, setFilteredWarranties] = useState(warranties);

  useEffect(() => {
    if (invoice) {
      setFormData({
        ...invoice,
        issue_date: invoice.issue_date ? format(new Date(invoice.issue_date), 'yyyy-MM-dd') : '',
        due_date: invoice.due_date ? format(new Date(invoice.due_date), 'yyyy-MM-dd') : ''
      });
    }
  }, [invoice]);

  useEffect(() => {
    if (formData.customer_id) {
      setFilteredWarranties(warranties.filter(w => w.customer_id === formData.customer_id));
    } else {
      setFilteredWarranties(warranties);
    }
  }, [formData.customer_id, warranties]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    if (field === 'warranty_id') {
      const selectedWarranty = warranties.find(w => w.id === value);
      if (selectedWarranty) {
        setFormData(prev => ({ ...prev, project_id: selectedWarranty.project_id, [field]: value })); // Update project_id and the warranty_id field
      } else {
        setFormData(prev => ({ ...prev, project_id: '', [field]: value })); // Clear project_id if no warranty or empty
      }
    }
  };
  
  const handleCustomerChange = (value) => {
    const customerWarranties = warranties.filter(w => w.customer_id === value);
    setFormData(prev => {
        const newFormData = {
            ...prev,
            customer_id: value,
            warranty_id: customerWarranties.length === 1 ? customerWarranties[0].id : '', // Auto-select if only one
        };

        // If a single warranty is auto-selected, also set its project_id
        if (customerWarranties.length === 1) {
            newFormData.project_id = customerWarranties[0].project_id;
        } else {
            newFormData.project_id = ''; // Clear project_id if customer changes and no single warranty is auto-selected
        }
        return newFormData;
    });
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
            <Receipt className="w-6 h-6 text-blue-500" />
            {isEditing ? '編輯發票資料' : '建立新發票'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="customer_id" className="flex items-center gap-2 font-medium">
                <User className="w-4 h-4" />
                客戶 *
              </Label>
              <Select
                value={formData.customer_id}
                onValueChange={handleCustomerChange}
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
            
            <div className="space-y-2">
              <Label htmlFor="warranty_id" className="flex items-center gap-2 font-medium">
                <Shield className="w-4 h-4" />
                相關保固 (可選)
              </Label>
              <Select
                value={formData.warranty_id}
                onValueChange={(value) => handleChange('warranty_id', value)}
                disabled={!formData.customer_id}
              >
                <SelectTrigger className="bg-white/50">
                  <SelectValue placeholder="選擇相關保固項目" />
                </SelectTrigger>
                <SelectContent>
                  {filteredWarranties.map(w => (
                    <SelectItem key={w.id} value={w.id}>
                      {w.project_number} - {w.warranty_content}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="invoice_number" className="flex items-center gap-2 font-medium">
                  <FileText className="w-4 h-4" />
                  發票編號 *
                </Label>
                <Input
                  id="invoice_number"
                  value={formData.invoice_number}
                  onChange={(e) => handleChange('invoice_number', e.target.value)}
                  placeholder="例如: INV-2024003"
                  required
                  className="bg-white/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount" className="flex items-center gap-2 font-medium">
                  <DollarSign className="w-4 h-4" />
                  金額 *
                </Label>
                <div className="flex gap-2"> {/* Added flex container for currency and amount inputs */}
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
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => handleChange('amount', parseFloat(e.target.value) || '')}
                    placeholder="輸入發票金額"
                    required
                    className="bg-white/50"
                  />
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="issue_date" className="flex items-center gap-2 font-medium">
                  <Calendar className="w-4 h-4" />
                  開立日期 *
                </Label>
                <Input
                  id="issue_date"
                  type="date"
                  value={formData.issue_date}
                  onChange={(e) => handleChange('issue_date', e.target.value)}
                  required
                  className="bg-white/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="due_date" className="flex items-center gap-2 font-medium">
                  <Calendar className="w-4 h-4" />
                  到期日期
                </Label>
                <Input
                  id="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => handleChange('due_date', e.target.value)}
                  className="bg-white/50"
                />
              </div>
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
                placeholder="發票項目說明..."
                rows={3}
                className="bg-white/50"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="status" className="flex items-center gap-2 font-medium">
                <DollarSign className="w-4 h-4" />
                付款狀態
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleChange('status', value)}
              >
                <SelectTrigger className="bg-white/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="未付款">未付款</SelectItem>
                  <SelectItem value="已付款">已付款</SelectItem>
                  <SelectItem value="逾期">逾期</SelectItem>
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
                {isEditing ? '更新發票' : '儲存發票'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
