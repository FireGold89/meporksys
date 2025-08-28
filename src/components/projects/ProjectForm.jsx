import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Briefcase, User, Building, FileText, Calendar, DollarSign, Users, Paperclip, UserCheck } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function ProjectForm({ project, customers, properties, engineers, onSave, onCancel, isEditing = false }) {
  const [formData, setFormData] = useState({
    customer_id: '',
    property_id: '',
    project_number: '',
    project_name: '',
    invoice_number: '',
    description: '',
    status: '進行中',
    completion_date: '',
    project_value: '',
    subcontractor_name: '',
    subcontractor_quotation_number: '',
    subcontractor_quotation_date: '',
    requested_completion_date: '',
    has_maintenance_period: false,
    warranty_start_date: '',
    warranty_end_date: '',
    responsible_engineer_id: '',
    signing_date: ''
  });

  const [filteredProperties, setFilteredProperties] = useState(properties || []);

  useEffect(() => {
    if (project) {
      const formattedProject = {};
      for (const key in project) {
        if (key.endsWith('_date') && project[key]) {
          formattedProject[key] = format(new Date(project[key]), 'yyyy-MM-dd');
        } else {
          formattedProject[key] = project[key] === null ? '' : project[key];
        }
      }
      setFormData(prev => ({...prev, ...formattedProject}));
    }
  }, [project]);

  useEffect(() => {
    if (formData.customer_id && properties) {
      setFilteredProperties(properties.filter(p => p.customer_id === formData.customer_id));
    } else {
      setFilteredProperties(properties || []);
    }
  }, [formData.customer_id, properties]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSave = {
        ...formData,
        project_value: formData.project_value ? parseFloat(formData.project_value) : null
    };
    onSave(dataToSave);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCustomerChange = (customerId) => {
    const customerProperties = properties?.filter(p => p.customer_id === customerId) || [];
    setFormData(prev => ({
      ...prev,
      customer_id: customerId,
      property_id: customerProperties.length === 1 ? customerProperties[0].id : '' // Auto-select if only one
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <form onSubmit={handleSubmit}>
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader className="pb-6">
            <CardTitle className="flex items-center gap-2 text-xl text-slate-800">
              <Briefcase className="w-6 h-6 text-blue-500" />
              {isEditing ? '編輯工程資料' : '新增工程'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">

            {/* Section 1: Basic Info */}
            <div className="p-6 border rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><FileText className="w-5 h-5" />基本資料</h3>
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="project_number">工程編號 *</Label>
                        <Input id="project_number" value={formData.project_number} onChange={(e) => handleChange('project_number', e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="project_name">工程名稱 *</Label>
                        <Input id="project_name" value={formData.project_name} onChange={(e) => handleChange('project_name', e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="invoice_number">發票編號</Label>
                        <Input id="invoice_number" value={formData.invoice_number} onChange={(e) => handleChange('invoice_number', e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="customer_id">客戶 *</Label>
                        <Select value={formData.customer_id} onValueChange={handleCustomerChange} required>
                            <SelectTrigger><SelectValue placeholder="選擇客戶" /></SelectTrigger>
                            <SelectContent>{customers?.map(c => <SelectItem key={c.id} value={c.id}>{c.company_name}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="property_id">物業 *</Label>
                        <Select value={formData.property_id} onValueChange={(value) => handleChange('property_id', value)} required disabled={!formData.customer_id}>
                            <SelectTrigger><SelectValue placeholder={formData.customer_id ? "選擇物業" : "請先選擇客戶"} /></SelectTrigger>
                            <SelectContent>
                                {filteredProperties.map(p => (
                                    <SelectItem key={p.id} value={p.id}>{p.property_name} ({p.property_code})</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="description">工程內容描述</Label>
                        <Textarea id="description" value={formData.description} onChange={(e) => handleChange('description', e.target.value)} rows={3} />
                    </div>
                </div>
            </div>
            
            {/* Section 2: Dates and Status */}
            <div className="p-6 border rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Calendar className="w-5 h-5" />日期與狀態</h3>
                <div className="grid md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="signing_date">簽署日期</Label>
                        <Input id="signing_date" type="date" value={formData.signing_date} onChange={(e) => handleChange('signing_date', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="requested_completion_date">申請完工日期</Label>
                        <Input id="requested_completion_date" type="date" value={formData.requested_completion_date} onChange={(e) => handleChange('requested_completion_date', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="completion_date">實際完工日期</Label>
                        <Input id="completion_date" type="date" value={formData.completion_date} onChange={(e) => handleChange('completion_date', e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="project_value">工程總金額</Label>
                        <Input id="project_value" type="number" value={formData.project_value} onChange={(e) => handleChange('project_value', e.target.value)} placeholder="HKD" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="status">工程狀態</Label>
                        <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                            <SelectTrigger><SelectValue/></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="進行中">進行中</SelectItem>
                                <SelectItem value="已完工">已完工</SelectItem>
                                <SelectItem value="暫停">暫停</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            {/* Section 3: Subcontractor */}
            <div className="p-6 border rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Users className="w-5 h-5" />承判商資料</h3>
                <div className="grid md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="subcontractor_name">承判商名稱</Label>
                        <Input id="subcontractor_name" value={formData.subcontractor_name} onChange={(e) => handleChange('subcontractor_name', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="subcontractor_quotation_number">報價單編號</Label>
                        <Input id="subcontractor_quotation_number" value={formData.subcontractor_quotation_number} onChange={(e) => handleChange('subcontractor_quotation_number', e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="subcontractor_quotation_date">報價單日期</Label>
                        <Input id="subcontractor_quotation_date" type="date" value={formData.subcontractor_quotation_date} onChange={(e) => handleChange('subcontractor_quotation_date', e.target.value)} />
                    </div>
                </div>
            </div>

            {/* Section 4: Warranty */}
             <div className="p-6 border rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Paperclip className="w-5 h-5" />保固與負責人</h3>
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="flex items-center space-x-2">
                        <Switch id="has_maintenance_period" checked={formData.has_maintenance_period} onCheckedChange={(checked) => handleChange('has_maintenance_period', checked)} />
                        <Label htmlFor="has_maintenance_period">是否有保養期</Label>
                    </div>
                    <div className="space-y-2">
                         <Label htmlFor="responsible_engineer_id" className="flex items-center gap-2"><UserCheck className="w-4 h-4"/>工程負責人</Label>
                        <Select value={formData.responsible_engineer_id} onValueChange={(value) => handleChange('responsible_engineer_id', value)}>
                            <SelectTrigger><SelectValue placeholder="選擇負責人" /></SelectTrigger>
                            <SelectContent>{engineers && engineers.map(e => <SelectItem key={e.id} value={e.id}>{e.name} ({e.employee_id})</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="warranty_start_date">保固開始日期</Label>
                        <Input id="warranty_start_date" type="date" value={formData.warranty_start_date} onChange={(e) => handleChange('warranty_start_date', e.target.value)} disabled={!formData.has_maintenance_period}/>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="warranty_end_date">保固結束日期</Label>
                        <Input id="warranty_end_date" type="date" value={formData.warranty_end_date} onChange={(e) => handleChange('warranty_end_date', e.target.value)} disabled={!formData.has_maintenance_period}/>
                    </div>
                </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={onCancel} className="flex-1">取消</Button>
              <Button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700">{isEditing ? '更新工程' : '新增工程'}</Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </motion.div>
  );
}