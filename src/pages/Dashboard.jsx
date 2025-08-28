import React, { useState, useEffect } from "react";
import { Customer, Warranty, Invoice } from "@/api/entities";
import { Users, Shield, Receipt, AlertTriangle, FileWarning } from "lucide-react";
import { differenceInDays, addDays, format, isPast } from "date-fns";
import { motion } from "framer-motion";

import StatsCard from "../components/dashboard/StatsCard";
import ExpiringWarranties from "../components/dashboard/ExpiringWarranties";
import RecentInvoices from "../components/dashboard/RecentInvoices";
import ExpiredUnpaidWarranties from "../components/dashboard/ExpiredUnpaidWarranties";

export default function Dashboard() {
  const [customers, setCustomers] = useState([]);
  const [warranties, setWarranties] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [expiringWarranties, setExpiringWarranties] = useState([]);
  const [expiredUnpaidWarranties, setExpiredUnpaidWarranties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [customersData, warrantiesData, invoicesData] = await Promise.all([
        Customer.list(),
        Warranty.list('-end_date'),
        Invoice.list('-created_date')
      ]);
      
      setCustomers(customersData);
      setWarranties(warrantiesData);
      setInvoices(invoicesData);
      
      const now = new Date();
      
      // 找出30天內到期的保固
      const expiring = warrantiesData.filter(warranty => {
        const endDate = new Date(warranty.end_date);
        const daysUntil = differenceInDays(endDate, now);
        return daysUntil <= 30 && daysUntil >= 0;
      });
      setExpiringWarranties(expiring);

      // 計算已到期且未繳費的保固
      const expiredAndUnpaid = warrantiesData.filter(w => 
        isPast(new Date(w.end_date)) && (w.payment_status === '未繳費' || w.payment_status === '逾期')
      );
      setExpiredUnpaidWarranties(expiredAndUnpaid);
      
    } catch (error) {
      console.error("載入資料時發生錯誤:", error);
    }
    setIsLoading(false);
  };

  const handleCreateInvoice = async (warranty) => {
    try {
      const invoiceNumber = `INV-${Date.now()}`;
      const dueDate = addDays(new Date(), 30);
      
      await Invoice.create({
        customer_id: warranty.customer_id,
        warranty_id: warranty.id,
        invoice_number: invoiceNumber,
        issue_date: format(new Date(), 'yyyy-MM-dd'),
        due_date: format(dueDate, 'yyyy-MM-dd'),
        amount: warranty.annual_fee,
        currency: warranty.currency || 'HKD',
        description: `保固費用 - ${warranty.warranty_content}`,
        status: '未付款'
      });

      // 更新保固提醒狀態
      await Warranty.update(warranty.id, {
        ...warranty,
        reminder_sent: true
      });

      loadData();
    } catch (error) {
      console.error("建立發票時發生錯誤:", error);
    }
  };

  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer?.company_name || '未知客戶';
  };

  const downloadExcel = async () => {
    setIsExporting(true);
    try {
      // 準備匯出資料
      const exportData = invoices.map(invoice => ({
        '客戶名稱': getCustomerName(invoice.customer_id),
        '發票編號': invoice.invoice_number,
        '開立日期': format(new Date(invoice.issue_date), "yyyy-MM-dd"),
        '到期日期': format(new Date(invoice.due_date), "yyyy-MM-dd"),
        '金額': invoice.amount,
        '貨幣': invoice.currency,
        '狀態': invoice.status,
        '項目描述': invoice.description,
        '建立日期': format(new Date(invoice.created_date), "yyyy-MM-dd")
      }));

      // 轉換為CSV格式
      const headers = Object.keys(exportData[0]);
      const csvContent = [
        headers.join(','),
        ...exportData.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
      ].join('\n');

      // 加入BOM標記確保中文正確顯示
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `發票資料_${format(new Date(), 'yyyy-MM-dd')}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("匯出CSV時發生錯誤:", error);
    }
    setIsExporting(false);
  };

  const unpaidInvoices = invoices.filter(inv => inv.status === '未付款' || inv.status === '逾期');
  const activeWarranties = warranties.filter(w => new Date(w.end_date) > new Date());

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-900 mb-2">美博工程保固管理儀表板</h1>
          <p className="text-slate-600">監控客戶保固狀態與待辦事項</p>
          <button 
            onClick={downloadExcel} 
            disabled={isExporting || invoices.length === 0}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? '匯出中...' : '匯出發票資料 (CSV)'}
          </button>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <StatsCard
            title="總客戶數"
            value={customers.length}
            icon={Users}
            gradient="bg-gradient-to-r from-blue-500 to-blue-600"
            textColor="text-blue-600"
            delay={0}
          />
          <StatsCard
            title="有效保固"
            value={activeWarranties.length}
            icon={Shield}
            gradient="bg-gradient-to-r from-green-500 to-green-600"
            textColor="text-green-600"
            delay={0.1}
          />
          <StatsCard
            title="待收款發票"
            value={unpaidInvoices.length}
            icon={Receipt}
            gradient="bg-gradient-to-r from-orange-500 to-orange-600"
            textColor="text-orange-600"
            delay={0.2}
          />
          <StatsCard
            title="即將到期"
            value={expiringWarranties.length}
            icon={AlertTriangle}
            gradient="bg-gradient-to-r from-yellow-500 to-yellow-600"
            textColor="text-yellow-600"
            delay={0.3}
          />
          <StatsCard
            title="已到期未繳費"
            value={expiredUnpaidWarranties.length}
            icon={FileWarning}
            gradient="bg-gradient-to-r from-red-500 to-red-600"
            textColor="text-red-600"
            delay={0.4}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <ExpiringWarranties 
              warranties={expiringWarranties}
              customers={customers}
              onCreateInvoice={handleCreateInvoice}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <RecentInvoices 
              invoices={invoices.slice(0, 5)}
              customers={customers}
            />
          </motion.div>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <ExpiredUnpaidWarranties
            warranties={expiredUnpaidWarranties}
            customers={customers}
            onCreateInvoice={handleCreateInvoice}
          />
        </motion.div>
      </div>
    </div>
  );
}