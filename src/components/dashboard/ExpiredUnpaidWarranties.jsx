import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileWarning, Calendar, User, AlertCircle } from "lucide-react";
import { format, formatDistanceToNowStrict } from "date-fns";
import { zhHK } from 'date-fns/locale';
import { motion } from "framer-motion";

export default function ExpiredUnpaidWarranties({ warranties, customers, onCreateInvoice }) {
  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer?.company_name || '未知客戶';
  };

  return (
    <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-slate-800">
          <FileWarning className="w-5 h-5 text-red-500" />
          已到期未繳費保固
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {warranties.map((warranty, index) => {
            const expiredDuration = formatDistanceToNowStrict(new Date(warranty.end_date), { 
              addSuffix: true,
              locale: zhHK 
            });
            return (
              <motion.div
                key={warranty.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 rounded-xl bg-red-50 border border-red-200 hover:shadow-md transition-all duration-200"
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
                    <div className="flex items-center gap-2 text-sm text-red-700 font-medium">
                      <Calendar className="w-4 h-4" />
                      到期日: {format(new Date(warranty.end_date), 'yyyy/MM/dd')}
                    </div>
                  </div>
                  <Badge className="bg-red-500 text-white font-medium">
                    已逾期 {expiredDuration}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-red-600">
                    {warranty.currency} {warranty.annual_fee?.toLocaleString()}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => onCreateInvoice(warranty)}
                    className="bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 shadow-md"
                  >
                    <AlertCircle className="w-4 h-4 mr-2" />
                    立即建立催款發票
                  </Button>
                </div>
              </motion.div>
            );
          })}
          {warranties.length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <FileWarning className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-slate-600">所有過期款項皆已結清！</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}