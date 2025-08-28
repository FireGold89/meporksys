import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function StatsCard({ title, value, icon: Icon, gradient, textColor, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Card className="relative overflow-hidden bg-white/60 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
        <div className={`absolute top-0 right-0 w-32 h-32 transform translate-x-8 -translate-y-8 ${gradient} rounded-full opacity-20`} />
        <CardContent className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
              <p className={`text-3xl font-bold ${textColor}`}>
                {value}
              </p>
            </div>
            <div className={`p-3 rounded-xl ${gradient} bg-opacity-20 shadow-lg`}>
              <Icon className={`w-6 h-6 ${textColor}`} />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}