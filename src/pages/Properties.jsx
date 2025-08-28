import React, { useState, useEffect } from "react";
import { Property, Customer } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2,
  Building2,
  User,
  Phone,
  Mail,
  MapPin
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

import PropertyForm from "../components/properties/PropertyForm";

export default function Properties() {
  const [properties, setProperties] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [propertiesData, customersData] = await Promise.all([
        Property.list('-created_date'),
        Customer.list()
      ]);
      setProperties(propertiesData);
      setCustomers(customersData);
    } catch (error) {
      console.error("載入物業資料時發生錯誤:", error);
    }
    setIsLoading(false);
  };

  const handleSave = async (propertyData) => {
    try {
      if (editingProperty) {
        await Property.update(editingProperty.id, propertyData);
      } else {
        await Property.create(propertyData);
      }
      setShowForm(false);
      setEditingProperty(null);
      loadData();
    } catch (error) {
      console.error("儲存物業資料時發生錯誤:", error);
    }
  };

  const handleEdit = (property) => {
    setEditingProperty(property);
    setShowForm(true);
  };

  const handleDelete = async (property) => {
    try {
      await Property.delete(property.id);
      loadData();
    } catch (error) {
      console.error("刪除物業時發生錯誤:", error);
    }
  };

  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer?.company_name || '未知客戶';
  };

  const getPropertyTypeColor = (type) => {
    const colors = {
      "住宅": "bg-blue-100 text-blue-800 border-blue-200",
      "商業": "bg-green-100 text-green-800 border-green-200",
      "工業": "bg-orange-100 text-orange-800 border-orange-200",
      "辦公室": "bg-purple-100 text-purple-800 border-purple-200",
      "其他": "bg-gray-100 text-gray-800 border-gray-200"
    };
    return colors[type] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const filteredProperties = properties.filter(property =>
    property.property_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    property.property_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    property.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getCustomerName(property.customer_id).toLowerCase().includes(searchTerm.toLowerCase())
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
                <h1 className="text-3xl font-bold text-slate-900 mb-2">物業管理</h1>
                <p className="text-slate-600">管理客戶擁有的不同物業資訊</p>
              </div>
              <Button 
                onClick={() => {
                  setEditingProperty(null);
                  setShowForm(true);
                }}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                新增物業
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
                  placeholder="搜尋物業名稱、編號、地址或客戶..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/80 backdrop-blur-sm border-0 shadow-md"
                />
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredProperties.map((property, index) => (
                  <motion.div
                    key={property.id}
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
                              <Building2 className="w-5 h-5" />
                              <span className="truncate">{property.property_name}</span>
                            </CardTitle>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-xs">
                                {property.property_code}
                              </Badge>
                              <Badge className={getPropertyTypeColor(property.property_type)}>
                                {property.property_type}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(property)}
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
                                    確定要刪除物業「{property.property_name}」嗎？此操作無法復原。
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>取消</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(property)}>
                                    刪除
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <User className="w-4 h-4" />
                          {getCustomerName(property.customer_id)}
                        </div>
                        {property.address && (
                          <div className="flex items-start gap-2 text-sm text-slate-600">
                            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span className="truncate">{property.address}</span>
                          </div>
                        )}
                        {property.contact_person && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <User className="w-4 h-4" />
                            {property.contact_person}
                          </div>
                        )}
                        {property.contact_phone && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Phone className="w-4 h-4" />
                            {property.contact_phone}
                          </div>
                        )}
                        {property.contact_email && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Mail className="w-4 h-4" />
                            <span className="truncate">{property.contact_email}</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {filteredProperties.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg mb-2">
                  {searchTerm ? '找不到符合條件的物業' : '尚未新增任何物業資料'}
                </p>
                <p className="text-slate-400">
                  {searchTerm ? '請嘗試其他搜尋條件' : '點選上方按鈕開始新增物業'}
                </p>
              </motion.div>
            )}
          </>
        ) : (
          <PropertyForm
            property={editingProperty}
            customers={customers}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingProperty(null);
            }}
            isEditing={!!editingProperty}
          />
        )}
      </div>
    </div>
  );
}