
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Receipt, User, Calendar } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function RecentInvoices({ invoices, customers }) {
  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer?.company_name || '未知客戶';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case '已付款': return "bg-green-100 text-green-800 border-green-200";
      case '未付款': return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case '逾期': return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return (
    <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-slate-800">
          <Receipt className="w-5 h-5 text-blue-500" />
          最近發票
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {invoices.slice(0, 5).map((invoice, index) => (
            <motion.div
              key={invoice.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 rounded-xl bg-white/80 border border-slate-200 hover:shadow-md transition-all duration-200"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4 text-slate-500" />
                    <p className="font-semibold text-slate-800">
                      {getCustomerName(invoice.customer_id)}
                    </p>
                  </div>
                  <p className="text-sm text-slate-600 mb-2">
                    發票編號: {invoice.invoice_number}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Calendar className="w-4 h-4" />
                    開立日期: {format(new Date(invoice.issue_date), 'yyyy/MM/dd')}
                  </div>
                </div>
                <Badge className={`${getStatusColor(invoice.status)} font-medium`}>
                  {invoice.status}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-blue-600">
                  {invoice.currency} {invoice.amount?.toLocaleString()}
                </span>
                <span className="text-sm text-slate-500">
                  到期: {format(new Date(invoice.due_date), 'MM/dd')}
                </span>
              </div>
            </motion.div>
          ))}
          {invoices.length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Receipt className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-slate-600">尚無發票記錄</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
