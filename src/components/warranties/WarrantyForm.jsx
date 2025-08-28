import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, User, FileText, Calendar, DollarSign, Briefcase, Building2, UserCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function WarrantyForm({ warranty, customers, projects, properties, engineers, onSave, onCancel, isEditing = false }) {
  const [formData, setFormData] = useState(warranty || {
    project_id: '',
    customer_id: '',
    property_id: '',
    project_number: '',
    warranty_content: '',
    start_date: '',
    end_date: '',
    annual_fee: '',
    currency: 'HKD',
    payment_status: '未繳費',
    responsible_engineer_id: '',
    next_payment_due: ''
  });
  
  const [isMaintenanceIncluded, setIsMaintenanceIncluded] = useState(false);

  useEffect(() => {
    if (warranty) {
      setFormData({
        ...warranty,
        start_date: warranty.start_date ? new Date(warranty.start_date).toISOString().split('T')[0] : '',
        end_date: warranty.end_date ? new Date(warranty.end_date).toISOString().split('T')[0] : '',
        next_payment_due: warranty.next_payment_due ? new Date(warranty.next_payment_due).toISOString().split('T')[0] : '',
        currency: warranty.currency || 'HKD'
      });
      const selectedProject = projects.find(p => p.id === warranty.project_id);
      if (selectedProject?.has_maintenance_period) {
        setIsMaintenanceIncluded(true);
      }
    }
  }, [warranty, projects]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const handleProjectSelect = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    
    const newFormData = {
      ...formData,
      project_id: project.id,
      customer_id: project.customer_id,
      property_id: project.property_id,
      project_number: project.project_number,
      warranty_content: project.description,
      start_date: project.warranty_start_date ? new Date(project.warranty_start_date).toISOString().split('T')[0] : '',
      end_date: project.warranty_end_date ? new Date(project.warranty_end_date).toISOString().split('T')[0] : '',
      responsible_engineer_id: project.responsible_engineer_id || '',
    };
    
    if (project.has_maintenance_period) {
      newFormData.annual_fee = 0;
      newFormData.payment_status = '已繳費';
      setIsMaintenanceIncluded(true);
    } else {
      setIsMaintenanceIncluded(false);
    }
    
    setFormData(newFormData);
  };

  const getCustomerName = (customerId) => customers.find(c => c.id === customerId)?.company_name || "N/A";
  const getPropertyName = (propertyId) => properties.find(p => p.id === propertyId)?.property_name || "N/A";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto"
    >
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
        <CardHeader className="pb-6">
          <CardTitle className="flex items-center gap-2 text-xl text-slate-800">
            <Shield className="w-6 h-6 text-blue-500" />
            {isEditing ? '編輯保固資料' : '新增保固'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
             <div className="space-y-2 p-4 border rounded-lg bg-slate-50">
                <Label htmlFor="project_id" className="flex items-center gap-2 font-medium">
                  <Briefcase className="w-4 h-4" />
                  選擇關聯工程 *
                </Label>
                <Select
                  value={formData.project_id}
                  onValueChange={handleProjectSelect}
                  required
                  disabled={isEditing}
                >
                  <SelectTrigger className="bg-white">
                    <SelectValue placeholder="從工程項目建立保固..." />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map(project => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.project_number} - {project.project_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                 {formData.project_id && (
                  <div className="text-sm text-slate-600 mt-2 grid grid-cols-2 gap-2">
                    <p><span className="font-semibold">客戶:</span> {getCustomerName(formData.customer_id)}</p>
                    <p><span className="font-semibold">物業:</span> {getPropertyName(formData.property_id)}</p>
                  </div>
                )}
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 font-medium">
                <FileText className="w-4 h-4" />
                工程內容
              </Label>
              <Textarea
                value={formData.warranty_content}
                readOnly
                rows={3}
                className="bg-slate-100 cursor-not-allowed"
              />
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 font-medium">
                  <Calendar className="w-4 h-4" />
                  起始日期 *
                </Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  readOnly
                  required
                  className="bg-slate-100 cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2 font-medium">
                  <Calendar className="w-4 h-4" />
                  到期日期 *
                </Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  readOnly
                  required
                  className="bg-slate-100 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
               <div className="space-y-2">
                <Label htmlFor="annual_fee" className="flex items-center gap-2 font-medium">
                  <DollarSign className="w-4 h-4" />
                  年費金額
                </Label>
                <div className="flex gap-2">
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => handleChange('currency', value)}
                    disabled={isMaintenanceIncluded}
                  >
                    <SelectTrigger className={`w-[100px] ${isMaintenanceIncluded ? 'bg-slate-100' : 'bg-white/50'}`}>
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
                    id="annual_fee"
                    type="number"
                    value={formData.annual_fee}
                    onChange={(e) => handleChange('annual_fee', parseFloat(e.target.value) || '')}
                    placeholder="輸入金額"
                    className={isMaintenanceIncluded ? 'bg-slate-100 cursor-not-allowed' : 'bg-white/50'}
                    readOnly={isMaintenanceIncluded}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="payment_status" className="flex items-center gap-2 font-medium">
                  <DollarSign className="w-4 h-4" />
                  繳費狀態
                </Label>
                <Select
                  value={formData.payment_status}
                  onValueChange={(value) => handleChange('payment_status', value)}
                  disabled={isMaintenanceIncluded}
                >
                  <SelectTrigger className={isMaintenanceIncluded ? 'bg-slate-100' : 'bg-white/50'}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="未繳費">未繳費</SelectItem>
                    <SelectItem value="已繳費">已繳費</SelectItem>
                    <SelectItem value="逾期">逾期</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
             <div className="grid md:grid-cols-2 gap-6">
               <div className="space-y-2">
                <Label htmlFor="responsible_engineer_id" className="flex items-center gap-2 font-medium"><UserCheck className="w-4 h-4"/>負責工程師</Label>
                <Select value={formData.responsible_engineer_id} onValueChange={(value) => handleChange('responsible_engineer_id', value)}>
                  <SelectTrigger className="bg-white/50"><SelectValue placeholder="選擇負責人"/></SelectTrigger>
                  <SelectContent>{engineers.map(e => <SelectItem key={e.id} value={e.id}>{e.name} ({e.employee_id})</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="next_payment_due" className="flex items-center gap-2 font-medium">
                  <Calendar className="w-4 h-4" />
                  下次繳費到期日
                </Label>
                <Input
                  id="next_payment_due"
                  type="date"
                  value={formData.next_payment_due}
                  onChange={(e) => handleChange('next_payment_due', e.target.value)}
                  className="bg-white/50"
                />
              </div>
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
                {isEditing ? '更新保固' : '新增保固'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}