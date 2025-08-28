
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Calendar, User } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { motion } from "framer-motion";

export default function ExpiringWarranties({ warranties, customers, onCreateInvoice }) {
  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer?.company_name || '未知客戶';
  };

  const getDaysUntilExpiry = (endDate) => {
    return differenceInDays(new Date(endDate), new Date());
  };

  const getUrgencyColor = (days) => {
    if (days <= 7) return "bg-red-100 text-red-800 border-red-200";
    if (days <= 30) return "bg-orange-100 text-orange-800 border-orange-200";
    return "bg-yellow-100 text-yellow-800 border-yellow-200"; // Changed from blue to yellow
  };

  return (
    <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-slate-800">
          <AlertTriangle className="w-5 h-5 text-orange-500" />
          即將到期保固
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {warranties.map((warranty, index) => {
            const daysUntil = getDaysUntilExpiry(warranty.end_date);
            return (
              <motion.div
                key={warranty.id}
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
                        {getCustomerName(warranty.customer_id)}
                      </p>
                    </div>
                    <p className="text-sm text-slate-600 mb-2">{warranty.warranty_content}</p>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Calendar className="w-4 h-4" />
                      到期日: {format(new Date(warranty.end_date), 'yyyy/MM/dd')}
                    </div>
                  </div>
                  <Badge className={`${getUrgencyColor(daysUntil)} font-medium`}>
                    {daysUntil > 0 ? `${daysUntil}天` : '已到期'}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-blue-600">
                    {warranty.currency} {warranty.annual_fee?.toLocaleString()}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => onCreateInvoice(warranty)}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md"
                  >
                    建立發票
                  </Button>
                </div>
              </motion.div>
            );
          })}
          {warranties.length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-slate-600">太棒了！沒有即將到期的保固</p> {/* Changed text */}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
