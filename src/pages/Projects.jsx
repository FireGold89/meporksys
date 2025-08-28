
import React, { useState, useEffect } from "react";
import { Project, Customer, Property, Engineer, Warranty, Invoice } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2,
  Briefcase,
  User,
  Building,
  Calendar,
  Check,
  Receipt // Added Receipt icon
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
import { format } from "date-fns";

import ProjectForm from "../components/projects/ProjectForm";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [invoices, setInvoices] = useState([]); // Add invoices state
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [projectData, customerData, propertyData, engineerData, invoiceData] = await Promise.all([
        Project.list('-created_date'),
        Customer.list(),
        Property.list(),
        Engineer.list(),
        Invoice.list() // Load invoices
      ]);
      setProjects(projectData);
      setCustomers(customerData);
      setProperties(propertyData);
      setEngineers(engineerData);
      setInvoices(invoiceData); // Set invoices
    } catch (error) {
      console.error("載入工程資料時發生錯誤:", error);
    }
    setIsLoading(false);
  };

  const handleSave = async (projectData) => {
    try {
      let savedProject;
      if (editingProject) {
        // When editing, first update the project
        await Project.update(editingProject.id, projectData);
        savedProject = { ...editingProject, ...projectData }; // Use merged data for consistency
      } else {
        // When creating, just create the new project
        savedProject = await Project.create(projectData);
      }
  
      // Sync logic: If the project has a maintenance period, create or update the corresponding warranty
      if (projectData.has_maintenance_period && projectData.warranty_start_date && projectData.warranty_end_date) {
        const warrantyData = {
          customer_id: projectData.customer_id,
          project_id: savedProject.id,
          property_id: projectData.property_id,
          project_number: projectData.project_number,
          warranty_content: projectData.description || '',
          start_date: projectData.warranty_start_date,
          end_date: projectData.warranty_end_date,
          annual_fee: 0, // No fee for maintenance period
          currency: 'HKD',
          payment_status: '已繳費', // Already paid as part of project
          responsible_engineer_id: projectData.responsible_engineer_id || ''
        };
  
        // Check if a warranty already exists for this project
        const existingWarranties = await Warranty.filter({ project_id: savedProject.id });
        
        if (existingWarranties.length > 0) {
          // If warranty exists, update it (useful when project details change)
          await Warranty.update(existingWarranties[0].id, warrantyData);
        } else {
          // If no warranty exists, create a new one
          await Warranty.create(warrantyData);
        }
      }
  
      setShowForm(false);
      setEditingProject(null);
      loadData();
    } catch (error) {
      console.error("儲存工程資料時發生錯誤:", error);
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  const handleDelete = async (project) => {
    try {
      await Project.delete(project.id);
      loadData();
    } catch (error) {
      console.error("刪除工程時發生錯誤:", error);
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
  
  const getStatusColor = (status) => {
    switch (status) {
      case '已完工': return "bg-green-100 text-green-800 border-green-200";
      case '進行中': return "bg-blue-100 text-blue-800 border-blue-200";
      case '暫停': return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  const filteredProjects = projects.filter(project =>
    project.project_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.project_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getPropertyName(project.property_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
    getCustomerName(project.customer_id).toLowerCase().includes(searchTerm.toLowerCase())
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
                <h1 className="text-3xl font-bold text-slate-900 mb-2">工程管理</h1>
                <p className="text-slate-600">集中管理所有工程項目與相關資料</p>
              </div>
              <Button 
                onClick={() => { setEditingProject(null); setShowForm(true); }}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                新增工程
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
                  placeholder="搜尋工程名稱、編號、物業或客戶..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/80 backdrop-blur-sm border-0 shadow-md"
                />
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredProjects.map((project, index) => {
                  const projectInvoices = invoices.filter(inv => inv.project_id === project.id);
                  return (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group flex flex-col h-full">
                      <CardHeader className="pb-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="flex items-center gap-2 text-lg text-slate-800 group-hover:text-blue-600 transition-colors">
                              <Briefcase className="w-5 h-5" />
                              {project.project_name}
                            </CardTitle>
                            <Badge variant="outline" className="mt-1 text-xs">
                              {project.project_number}
                            </Badge>
                          </div>
                           <Badge className={getStatusColor(project.status)}>
                            {project.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3 flex-grow">
                        <div className="flex items-start gap-2 text-sm text-slate-600">
                          <Building className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <span>{getPropertyName(project.property_id)}</span>
                        </div>
                         <div className="flex items-center gap-2 text-sm text-slate-600">
                          <User className="w-4 h-4" />
                          {getCustomerName(project.customer_id)}
                        </div>
                        {project.completion_date && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Calendar className="w-4 h-4" />
                            完工日期: {format(new Date(project.completion_date), 'yyyy/MM/dd')}
                          </div>
                        )}
                        {project.has_maintenance_period && (
                           <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                            <Check className="w-4 h-4" />
                            包含保養期
                          </div>
                        )}
                        {projectInvoices.length > 0 && (
                           <div className="border-t pt-3 mt-3">
                             <h4 className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1.5"><Receipt className="w-3 h-3"/>關聯發票</h4>
                             <div className="flex flex-wrap gap-1">
                               {projectInvoices.map(inv => (
                                 <Badge key={inv.id} variant="secondary">{inv.invoice_number}</Badge>
                               ))}
                             </div>
                           </div>
                        )}
                      </CardContent>
                      <div className="p-4 pt-2 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(project)}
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
                                    確定要刪除工程「{project.project_name}」嗎？此操作無法復原。
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>取消</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(project)}>
                                    刪除
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                    </Card>
                  </motion.div>
                )})}
              </AnimatePresence>
            </div>

            {filteredProjects.length === 0 && !isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg mb-2">
                  {searchTerm ? '找不到符合條件的工程' : '尚未新增任何工程項目'}
                </p>
                <p className="text-slate-400">
                  {searchTerm ? '點選上方按鈕開始新增工程' : '點選上方按鈕開始新增工程'}
                </p>
              </motion.div>
            )}
          </>
        ) : (
          <ProjectForm
            project={editingProject}
            customers={customers}
            properties={properties}
            engineers={engineers}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingProject(null);
            }}
            isEditing={!!editingProject}
          />
        )}
      </div>
    </div>
  );
}
