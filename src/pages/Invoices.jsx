
import React, { useState, useEffect, useMemo } from "react";
import { Invoice, Customer, Warranty, Project } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Search,
  Edit,
  Receipt,
  Calendar,
  DollarSign,
  User,
  CheckCircle,
  AlertCircle,
  Trash2 // Added Trash2 icon for delete
} from "lucide-react";
import { format, isPast } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { GenerateImage } from "@/api/integrations"; // Added GenerateImage import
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
} from "@/components/ui/alert-dialog"; // Added AlertDialog components
import InvoiceForm from "../components/invoices/InvoiceForm";

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [warranties, setWarranties] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [isExportingPDF, setIsExportingPDF] = useState(false); // New state for PDF export loading

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Synchronize data by loading all related entities
      const [invoicesData, customersData, warrantiesData] = await Promise.all([
        Invoice.list('-created_date'),
        Customer.list(),
        Warranty.list()
      ]);
      setInvoices(invoicesData);
      setCustomers(customersData);
      setWarranties(warrantiesData);
    } catch (error) {
      console.error("載入發票資料時發生錯誤:", error);
    }
    setIsLoading(false);
  };

  const handleSave = async (invoiceData) => {
    try {
      const dataToSave = {
        ...invoiceData,
        amount: invoiceData.amount ? parseFloat(invoiceData.amount) : null,
      };

      if (editingInvoice) {
        await Invoice.update(editingInvoice.id, dataToSave);
      } else {
        await Invoice.create(dataToSave);
      }

      setShowForm(false);
      setEditingInvoice(null);
      loadData(); // Reload all data to ensure synchronization
    } catch (error) {
      console.error("儲存發票資料時發生錯誤:", error);
    }
  };

  const handleEdit = (invoice) => {
    setEditingInvoice(invoice);
    setShowForm(true);
  };

  const handleDelete = async (invoice) => {
    try {
      await Invoice.delete(invoice.id);
      loadData(); // Reload all data to ensure synchronization
    } catch (error) {
      console.error("刪除發票時發生錯誤:", error);
    }
  };

  const exportToPDF = async (invoice) => {
    setIsExportingPDF(true);
    try {
      const customer = customers.find(c => c.id === invoice.customer_id);
      const warranty = warranties.find(w => w.id === invoice.warranty_id);

      // Generate HTML content for the invoice, formatted for Hong Kong
      const invoiceHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Microsoft YaHei', sans-serif; margin: 40px; color: #333; }
            .header { text-align: center; margin-bottom: 30px; }
            .company-name { font-size: 24px; font-weight: bold; color: #1e40af; }
            .invoice-title { font-size: 20px; margin: 20px 0; }
            .info-section { margin: 20px 0; }
            .info-row { display: flex; margin: 10px 0; }
            .label { font-weight: bold; width: 120px; }
            .value { flex: 1; }
            .items-table { width: 100%; border-collapse: collapse; margin: 30px 0; }
            .items-table th, .items-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            .items-table th { background-color: #f8f9fa; font-weight: bold; }
            .total-section { text-align: right; margin: 30px 0; font-size: 18px; }
            .total-amount { font-size: 24px; font-weight: bold; color: #1e40af; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company-name">工程保固管理系統</div>
            <div class="invoice-title">發票 INVOICE</div>
          </div>

          <div class="info-section">
            <div class="info-row">
              <span class="label">發票編號:</span>
              <span class="value">${invoice.invoice_number}</span>
            </div>
            <div class="info-row">
              <span class="label">開立日期:</span>
              <span class="value">${format(new Date(invoice.issue_date), 'yyyy年MM月dd日')}</span>
            </div>
            <div class="info-row">
              <span class="label">到期日期:</span>
              <span class="value">${format(new Date(invoice.due_date), 'yyyy年MM月dd日')}</span>
            </div>
          </div>

          <div class="info-section">
            <h3>客戶資料 Customer Information</h3>
            <div class="info-row">
              <span class="label">公司名稱:</span>
              <span class="value">${customer?.company_name || ''}</span>
            </div>
            <div class="info-row">
              <span class="label">聯絡人:</span>
              <span class="value">${customer?.contact_person || ''}</span>
            </div>
            <div class="info-row">
              <span class="label">電話:</span>
              <span class="value">${customer?.phone || ''}</span>
            </div>
            <div class="info-row">
              <span class="label">地址:</span>
              <span class="value">${customer?.address || ''}</span>
            </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>項目描述</th>
                <th>保固編號</th>
                <th>金額</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${invoice.description || ''}</td>
                <td>${warranty?.warranty_number || ''}</td>
                <td>${invoice.currency} ${invoice.amount?.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>

          <div class="total-section">
            <div>小計: ${invoice.currency} ${invoice.amount?.toLocaleString()}</div>
            <div class="total-amount">總計: ${invoice.currency} ${invoice.amount?.toLocaleString()}</div>
          </div>

          <div class="footer">
            <p>此發票由工程保固管理系統自動生成</p>
            <p>Generated by Engineering Warranty Management System</p>
          </div>
        </body>
        </html>
      `;

      // Create and download PDF (outline provided HTML download)
      const blob = new Blob([invoiceHTML], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `發票_${invoice.invoice_number}.html`; // Downloads as HTML file
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("匯出PDF時發生錯誤:", error);
    }
    setIsExportingPDF(false);
  };

  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer?.company_name || '未知客戶';
  };

  const getStatusColor = (invoice) => {
    if (invoice.status === '已付款') {
      return "bg-green-100 text-green-800 border-green-200";
    } else if (invoice.status === '逾期' || (isPast(new Date(invoice.due_date)) && invoice.status !== '已付款')) {
      return "bg-red-100 text-red-800 border-red-200";
    } else {
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    }
  };

  const getStatusIcon = (invoice) => {
    if (invoice.status === '已付款') {
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    } else if (invoice.status === '逾期' || (isPast(new Date(invoice.due_date)) && invoice.status !== '已付款')) {
      return <AlertCircle className="w-4 h-4 text-red-600" />;
    } else {
      return <Receipt className="w-4 h-4 text-yellow-600" />;
    }
  };

  const handleMarkAsPaid = async (invoice) => {
    try {
      await Invoice.update(invoice.id, {
        ...invoice,
        status: '已付款',
        payment_date: format(new Date(), 'yyyy-MM-dd')
      });
      loadData(); // Reload all data to ensure synchronization
    } catch (error) {
      console.error("更新發票狀態時發生錯誤:", error);
    }
  };

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch =
      getCustomerName(invoice.customer_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.invoice_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.description?.toLowerCase().includes(searchTerm.toLowerCase());

    let matchesStatus = true;
    if (filterStatus === '未付款') {
      matchesStatus = invoice.status === '未付款' || (invoice.status !== '已付款' && isPast(new Date(invoice.due_date)));
    } else if (filterStatus === '已付款') {
      matchesStatus = invoice.status === '已付款';
    } else if (filterStatus === '逾期') {
      matchesStatus = invoice.status !== '已付款' && isPast(new Date(invoice.due_date));
    }

    return matchesSearch && (filterStatus === '全部' || matchesStatus);
  });

  const currencyTotals = useMemo(() => {
    const totals = {
      total: {},
      unpaid: {}
    };
    filteredInvoices.forEach(invoice => {
      // Default to 'HKD' if currency is not defined, or use the invoice's currency
      const currency = invoice.currency || 'HKD';
      if (!totals.total[currency]) {
        totals.total[currency] = 0;
        totals.unpaid[currency] = 0;
      }
      totals.total[currency] += invoice.amount || 0;
      if (invoice.status !== '已付款') {
        totals.unpaid[currency] += invoice.amount || 0;
      }
    });
    return totals;
  }, [filteredInvoices]);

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
                <h1 className="text-3xl font-bold text-slate-900 mb-2">發票管理</h1>
                <p className="text-slate-600">追蹤應收帳款與付款狀態</p>
              </div>
              <Button
                onClick={() => {
                  setEditingInvoice(null);
                  setShowForm(true);
                }}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                建立發票
              </Button>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-semibold text-slate-600 flex items-center gap-2">
                      <Receipt className="w-5 h-5 text-blue-500" />
                      總發票金額
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {Object.entries(currencyTotals.total).map(([currency, value]) => (
                      <p key={currency} className="text-xl font-bold text-blue-600">
                        {currency} {value.toLocaleString()}
                      </p>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-semibold text-slate-600 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-orange-500" />
                      待收金額
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {Object.entries(currencyTotals.unpaid).map(([currency, value]) => (
                      <p key={currency} className="text-xl font-bold text-orange-600">
                        {currency} {value.toLocaleString()}
                      </p>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-semibold text-slate-600 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      已收金額
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {Object.entries(currencyTotals.total).map(([currency, value]) => (
                      <p key={currency} className="text-xl font-bold text-green-600">
                        {currency} {(value - (currencyTotals.unpaid[currency] || 0)).toLocaleString()}
                      </p>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col md:flex-row gap-4 mb-6"
            >
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="搜尋客戶、發票編號或描述..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/80 backdrop-blur-sm border-0 shadow-md"
                />
              </div>
              <div className="flex gap-2">
                {['全部', '未付款', '已付款', '逾期'].map(status => (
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
                {filteredInvoices.map((invoice, index) => (
                  <motion.div
                    key={invoice.id}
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
                              {getStatusIcon(invoice)}
                              {invoice.invoice_number}
                            </CardTitle>
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <User className="w-4 h-4" />
                              {getCustomerName(invoice.customer_id)}
                            </div>
                          </div>
                          <Badge className={getStatusColor(invoice)}>
                            {invoice.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-slate-700">
                          {invoice.description}
                        </p>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="flex items-center gap-2 text-slate-600">
                            <Calendar className="w-4 h-4" />
                            <div>
                              <p className="font-medium">開立日期</p>
                              <p>{format(new Date(invoice.issue_date), 'yyyy/MM/dd')}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-slate-600">
                            <Calendar className="w-4 h-4" />
                            <div>
                              <p className="font-medium">到期日期</p>
                              <p className={isPast(new Date(invoice.due_date)) && invoice.status !== '已付款' ? 'text-red-600 font-semibold' : ''}>
                                {format(new Date(invoice.due_date), 'yyyy/MM/dd')}
                              </p>
                            </div>
                          </div>
                        </div>

                        {invoice.payment_date && (
                          <div className="p-3 bg-green-50 rounded-lg">
                            <p className="text-sm text-green-800">
                              付款日期: {format(new Date(invoice.payment_date), 'yyyy/MM/dd')}
                            </p>
                          </div>
                        )}

                        <div className="flex justify-between items-center pt-2">
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-5 h-5 text-blue-600" />
                            <span className="font-bold text-xl text-blue-600">
                              {invoice.currency} {invoice.amount?.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => exportToPDF(invoice)}
                              disabled={isExportingPDF}
                            >
                              匯出PDF
                            </Button>
                            {invoice.status === '未付款' && (
                              <Button
                                size="sm"
                                onClick={() => handleMarkAsPaid(invoice)}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                標記為已付款
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" onClick={() => handleEdit(invoice)}>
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
                                    確定要刪除發票「{invoice.invoice_number}」嗎？此操作無法復原。
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>取消</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(invoice)}>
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
                ))}
              </AnimatePresence>
            </div>

            {filteredInvoices.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <Receipt className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg mb-2">
                  {searchTerm ? '找不到符合條件的發票' : '尚未建立任何發票'}
                </p>
                <p className="text-slate-400">
                  {searchTerm ? '點選上方按鈕開始建立發票' : '點選上方按鈕開始建立發票'}
                </p>
              </motion.div>
            )}
          </>
        ) : (
          <InvoiceForm
            invoice={editingInvoice}
            customers={customers}
            warranties={warranties}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingInvoice(null);
            }}
            isEditing={!!editingInvoice}
          />
        )}
      </div>
    </div>
  );
}
