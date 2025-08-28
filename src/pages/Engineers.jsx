import React, { useState, useEffect } from "react";
import { Engineer } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2,
  UserCheck,
  User,
  Phone,
  Mail,
  Building
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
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

import EngineerForm from "../components/engineers/EngineerForm";

export default function Engineers() {
  const [engineers, setEngineers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingEngineer, setEditingEngineer] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadEngineers();
  }, []);

  const loadEngineers = async () => {
    setIsLoading(true);
    try {
      const data = await Engineer.list('-created_date');
      setEngineers(data);
    } catch (error) {
      console.error("載入工程師資料時發生錯誤:", error);
    }
    setIsLoading(false);
  };

  const handleSave = async (engineerData) => {
    try {
      if (editingEngineer) {
        await Engineer.update(editingEngineer.id, engineerData);
      } else {
        await Engineer.create(engineerData);
      }
      setShowForm(false);
      setEditingEngineer(null);
      loadEngineers();
    } catch (error) {
      console.error("儲存工程師資料時發生錯誤:", error);
    }
  };

  const handleEdit = (engineer) => {
    setEditingEngineer(engineer);
    setShowForm(true);
  };

  const handleDelete = async (engineer) => {
    try {
      await Engineer.delete(engineer.id);
      loadEngineers();
    } catch (error) {
      console.error("刪除工程師時發生錯誤:", error);
    }
  };

  const filteredEngineers = engineers.filter(engineer =>
    engineer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    engineer.employee_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    engineer.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    engineer.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                <h1 className="text-3xl font-bold text-slate-900 mb-2">工程師管理</h1>
                <p className="text-slate-600">管理工程負責人員資料</p>
              </div>
              <Button 
                onClick={() => {
                  setEditingEngineer(null);
                  setShowForm(true);
                }}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                新增工程師
              </Button>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-6"
            >
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="搜尋姓名、員工編號、職位或部門..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/80 backdrop-blur-sm border-0 shadow-md"
                />
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredEngineers.map((engineer, index) => (
                  <motion.div
                    key={engineer.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="flex items-center gap-2 text-lg text-slate-800 group-hover:text-blue-600 transition-colors">
                              <UserCheck className="w-5 h-5" />
                              {engineer.name}
                            </CardTitle>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-xs">
                                {engineer.employee_id}
                              </Badge>
                              <Badge className={engineer.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                                {engineer.is_active ? "在職" : "離職"}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(engineer)}
                            >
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
                                    確定要刪除工程師「{engineer.name}」嗎？此操作無法復原。
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>取消</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(engineer)}>
                                    刪除
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {engineer.position && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <User className="w-4 h-4" />
                            {engineer.position}
                          </div>
                        )}
                        {engineer.department && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Building className="w-4 h-4" />
                            {engineer.department}
                          </div>
                        )}
                        {engineer.phone && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Phone className="w-4 h-4" />
                            {engineer.phone}
                          </div>
                        )}
                        {engineer.email && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Mail className="w-4 h-4" />
                            <span className="truncate">{engineer.email}</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {filteredEngineers.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <UserCheck className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg mb-2">
                  {searchTerm ? '找不到符合條件的工程師' : '尚未新增任何工程師資料'}
                </p>
                <p className="text-slate-400">
                  {searchTerm ? '請嘗試其他搜尋條件' : '點選上方按鈕開始新增工程師'}
                </p>
              </motion.div>
            )}
          </>
        ) : (
          <EngineerForm
            engineer={editingEngineer}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingEngineer(null);
            }}
            isEditing={!!editingEngineer}
          />
        )}
      </div>
    </div>
  );
}