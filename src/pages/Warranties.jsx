
import React, { useState, useEffect } from "react";
import { Warranty, Customer, Project, Property, Engineer, User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Search, 
  Edit, 
  Shield, 
  Calendar, 
  DollarSign,
  User as UserIcon, // Renamed to avoid conflict with User entity
  AlertTriangle,
  Trash2,
  Building2,
  UserCheck,
  Send, // Added Send icon
  Loader2 // Added Loader2 for loading state
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import WarrantyForm from "../components/warranties/WarrantyForm";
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
import { SendEmail } from "@/api/integrations";
import { toast, Toaster } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function Warranties() {
  const [warranties, setWarranties] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [properties, setProperties] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingWarranty, setEditingWarranty] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [sendingEmailId, setSendingEmailId] = useState(null);

  useEffect(() => {
    loadData();
    loadCurrentUser();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
    } catch (error) {
      console.error("無法獲取用戶資料:", error);
    }
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [warrantiesData, customersData, projectsData, propertiesData, engineersData] = await Promise.all([
        Warranty.list('-end_date'),
        Customer.list(),
        Project.list(),
        Property.list(),
        Engineer.list()
      ]);
      setWarranties(warrantiesData);
      setCustomers(customersData);
      setProjects(projectsData);
      setProperties(propertiesData);
      setEngineers(engineersData);
    } catch (error) {
      console.error("載入保固資料時發生錯誤:", error);
    }
    setIsLoading(false);
  };

  const handleSave = async (warrantyData) => {
    try {
      const dataToSave = {
        ...warrantyData,
        annual_fee: warrantyData.annual_fee ? parseFloat(warrantyData.annual_fee) : null
      };

      if (editingWarranty) {
        await Warranty.update(editingWarranty.id, dataToSave);
      } else {
        await Warranty.create(dataToSave);
      }
      setShowForm(false);
      setEditingWarranty(null);
      loadData();
    } catch (error) {
      console.error("儲存保固資料時發生錯誤:", error);
    }
  };

  const handleEdit = (warranty) => {
    setEditingWarranty(warranty);
    setShowForm(true);
  };

  const handleDelete = async (warranty) => {
    try {
      await Warranty.delete(warranty.id);
      loadData();
    } catch (error) {
      console.error("刪除保固時發生錯誤:", error);
    }
  };
  
  const handleResendNotification = async (warranty) => {
    if (!currentUser?.notification_email) {
      toast.error("請先在「系統設定」頁面設置您的通知郵箱。");
      return;
    }
    setSendingEmailId(warranty.id);
    
    const customerName = getCustomerName(warranty.customer_id);
    const statusInfo = getStatusInfo(warranty);
    const subject = `【保固系統提醒】${statusInfo.status}通知 - ${customerName} (${warranty.project_number})`;
    const body = `
      <p>您好,</p>
      <p>此郵件為您在美博工程保固系統中的一項保固提醒：</p>
      <ul>
        <li><strong>客戶名稱:</strong> ${customerName}</li>
        <li><strong>工程編號:</strong> ${warranty.project_number}</li>
        <li><strong>工程內容:</strong> ${warranty.warranty_content}</li>
        <li><strong>保固到期日:</strong> ${format(new Date(warranty.end_date), 'yyyy-MM-dd')}</li>
        <li><strong>年費金額:</strong> ${warranty.currency} ${warranty.annual_fee?.toLocaleString()}</li>
        <li><strong>目前狀態:</strong> ${statusInfo.status}</li>
      </ul>
      <p>請登入系統查看詳情並採取相應行動。</p>
      <p>謝謝您！</p>
    `;

    try {
      await SendEmail({
        to: currentUser.notification_email,
        subject: subject,
        body: body,
      });
      toast.success("提醒郵件已成功發送！");
    } catch (error) {
      console.error("郵件發送失敗:", error);
      toast.error("郵件發送失敗，請稍後再試。");
    } finally {
      setSendingEmailId(null);
    }
  };

  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer?.company_name || '未知客戶';
  };

  const getPropertyName = (propertyId) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.property_name || '未知物業';
  };

  const getEngineerName = (engineerId) => {
    const engineer = engineers.find(e => e.id === engineerId);
    return engineer?.name || '未指派';
  };

  const getDaysUntilExpiry = (endDate) => {
    return differenceInDays(new Date(endDate), new Date());
  };

  const getStatusInfo = (warranty) => {
    const daysUntil = getDaysUntilExpiry(warranty.end_date);
    
    if (daysUntil < 0) {
      return { status: '已到期', color: 'bg-red-100 text-red-800 border-red-200' };
    } else if (daysUntil <= 30) {
      return { status: '即將到期', color: 'bg-orange-100 text-orange-800 border-orange-200' };
    } else {
      return { status: '有效', color: 'bg-green-100 text-green-800 border-green-200' };
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case '已繳費': return "bg-green-100 text-green-800 border-green-200";
      case '未繳費': return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case '逾期': return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  const filteredWarranties = warranties.filter(warranty => {
    const customerName = getCustomerName(warranty.customer_id);
    const propertyName = getPropertyName(warranty.property_id);
    
    const matchesSearch = 
      customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      propertyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      warranty.warranty_content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      warranty.project_number?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === '全部') return matchesSearch;
    
    const statusInfo = getStatusInfo(warranty);
    return matchesSearch && statusInfo.status === filterStatus;
  });

  return (
    <TooltipProvider>
      <Toaster position="top-center" richColors />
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
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">保固管理</h1>
                  <p className="text-slate-600">追蹤客戶保固狀態與到期提醒</p>
                </div>
                <Button 
                  onClick={() => {
                    setEditingWarranty(null);
                    setShowForm(true);
                  }}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  新增保固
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
                    placeholder="搜尋客戶、物業、內容或專案編號..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white/80 backdrop-blur-sm border-0 shadow-md"
                  />
                </div>
                <div className="flex gap-2">
                  {['全部', '有效', '即將到期', '已到期'].map(status => (
                    <Button
                      key={status}
                      variant={filterStatus === status ? 'default' : 'outline'}
                      onClick={() => setFilterStatus(status)}
                      className={filterStatus === status ? 'bg-blue-600' : ''}
                    >
                      {status}
                    </Button>
                  ))}
                </div>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AnimatePresence>
                  {filteredWarranties.map((warranty, index) => {
                    const statusInfo = getStatusInfo(warranty);
                    const daysUntil = getDaysUntilExpiry(warranty.end_date);
                    
                    return (
                      <motion.div
                        key={warranty.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                          <CardHeader className="pb-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <CardTitle className="flex items-center gap-2 text-lg text-slate-800 mb-2">
                                  <Shield className="w-5 h-5 text-blue-500" />
                                  {warranty.project_number}
                                </CardTitle>
                                <div className="flex flex-col gap-2 text-sm text-slate-600 mb-2">
                                  <div className="flex items-center gap-2">
                                    <UserIcon className="w-4 h-4" />
                                    {getCustomerName(warranty.customer_id)}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Building2 className="w-4 h-4" />
                                    {getPropertyName(warranty.property_id)}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <UserCheck className="w-4 h-4" />
                                    {getEngineerName(warranty.responsible_engineer_id)}
                                  </div>
                                </div>
                              </div>
                              <div className="flex flex-col gap-2">
                                <Badge className={statusInfo.color}>
                                  {statusInfo.status}
                                </Badge>
                                <Badge className={getPaymentStatusColor(warranty.payment_status)}>
                                  {warranty.payment_status}
                                </Badge>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div>
                              <p className="text-xs text-slate-500 mb-1">工程內容</p>
                              <p className="text-sm text-slate-700 font-medium">
                                {warranty.warranty_content}
                              </p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div className="flex items-center gap-2 text-slate-600">
                                <Calendar className="w-4 h-4" />
                                <div>
                                  <p className="font-medium">起始日期</p>
                                  <p>{format(new Date(warranty.start_date), 'yyyy/MM/dd')}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 text-slate-600">
                                <Calendar className="w-4 h-4" />
                                <div>
                                  <p className="font-medium">到期日期</p>
                                  <p>{format(new Date(warranty.end_date), 'yyyy/MM/dd')}</p>
                                </div>
                              </div>
                            </div>

                            {daysUntil >= 0 && (
                              <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                                <AlertTriangle className="w-4 h-4 text-blue-600" />
                                <span className="text-sm font-medium text-blue-800">
                                  還有 {daysUntil} 天到期
                                </span>
                              </div>
                            )}

                            <div className="flex justify-between items-center pt-2">
                              <div className="flex items-center gap-2">
                                <DollarSign className="w-4 h-4 text-green-600" />
                                <span className="font-bold text-lg text-green-600">
                                  {warranty.currency} {warranty.annual_fee?.toLocaleString()}
                                </span>
                              </div>
                              <div className="flex gap-1">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span tabIndex={currentUser?.notification_email ? undefined : 0}>
                                      <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        onClick={() => handleResendNotification(warranty)}
                                        disabled={!currentUser?.notification_email || sendingEmailId === warranty.id}
                                        className="text-blue-500 hover:text-blue-700"
                                      >
                                        {sendingEmailId === warranty.id ? (
                                          <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                          <Send className="w-4 h-4" />
                                        )}
                                      </Button>
                                    </span>
                                  </TooltipTrigger>
                                  {!currentUser?.notification_email && (
                                    <TooltipContent>
                                      <p>請先在「系統設定」中設置通知郵箱</p>
                                    </TooltipContent>
                                  )}
                                </Tooltip>
                                <Button variant="ghost" size="icon" onClick={() => handleEdit(warranty)}>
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
                                        確定要刪除保固「{warranty.project_number}」嗎？此操作無法復原。
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>取消</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDelete(warranty)}>
                                        刪除
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {filteredWarranties.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <Shield className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 text-lg mb-2">
                    {searchTerm ? '找不到符合條件的保固記錄' : '尚未新增任何保固記錄'}
                  </p>
                  <p className="text-slate-400">
                    {searchTerm ? '請嘗試其他搜尋條件' : '點選上方按鈕開始新增保固'}
                  </p>
                </motion.div>
              )}
            </>
          ) : (
            <WarrantyForm
              warranty={editingWarranty}
              customers={customers}
              projects={projects}
              properties={properties}
              engineers={engineers}
              onSave={handleSave}
              onCancel={() => {
                setShowForm(false);
                setEditingWarranty(null);
              }}
              isEditing={!!editingWarranty}
            />
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
