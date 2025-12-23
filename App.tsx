import React, { useState, useMemo, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Building2, School as SchoolIcon, Users, FileText, Phone, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { INITIAL_SCHOOLS } from './constants';
import { School, SortField, SortOrder } from './types';
import Modal from './components/Modal';
import ConfirmationModal from './components/ConfirmationModal';
import { StatsCard } from './components/StatsCard';

const App: React.FC = () => {
  const [schools, setSchools] = useState<School[]>(INITIAL_SCHOOLS);
  const [searchTerm, setSearchTerm] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [schoolToDelete, setSchoolToDelete] = useState<string | null>(null);
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'ملك' | 'مستأجر'>('all');
  const [filterGender, setFilterGender] = useState<'all' | 'ذكر' | 'انثى'>('all');

  // Debounce search term
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchTerm(inputValue);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [inputValue]);

  // Logic for search and filtering
  const filteredSchools = useMemo(() => {
    return schools.filter((school) => {
      const matchesSearch =
        school.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        school.principal.toLowerCase().includes(searchTerm.toLowerCase()) ||
        school.ministryId.includes(searchTerm) ||
        school.phone.includes(searchTerm);

      const matchesType = filterType === 'all' || school.buildingType === filterType;
      const matchesGender = filterGender === 'all' || school.gender === filterGender;

      return matchesSearch && matchesType && matchesGender;
    });
  }, [schools, searchTerm, filterType, filterGender]);

  // CRUD Operations
  const handleSave = (schoolData: School) => {
    if (editingSchool) {
      // Update existing
      setSchools(schools.map(s => s.id === schoolData.id ? schoolData : s));
    } else {
      // Add new
      setSchools([schoolData, ...schools]);
    }
    setEditingSchool(null);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setSchoolToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (schoolToDelete) {
      setSchools(schools.filter(s => s.id !== schoolToDelete));
      setSchoolToDelete(null);
      setIsDeleteModalOpen(false);
    }
  };

  const handleEdit = (school: School) => {
    setEditingSchool(school);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingSchool(null);
    setIsModalOpen(true);
  };

  const handleExportExcel = () => {
    // Transform data to Arabic keys for the Excel file
    const dataToExport = schools.map(school => ({
      'اسم المدرسة': school.name,
      'المدير': school.principal,
      'الجنس': school.gender,
      'البناء': school.buildingType,
      'الرقم الوزاري': school.ministryId,
      'رقم الهاتف': school.phone
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "المدارس");
    // Generate buffer and trigger download
    XLSX.writeFile(wb, "قاعدة_بيانات_مدارس_القصر.xlsx");
  };

  // Stats
  const totalSchools = schools.length;
  const ownedCount = schools.filter(s => s.buildingType === 'ملك').length;
  const rentedCount = schools.filter(s => s.buildingType === 'مستأجر').length;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 pb-20">
      
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center h-auto sm:h-20 py-4 sm:py-0 gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <SchoolIcon className="text-white h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 leading-tight">قاعدة بيانات مدراء مدارس القصر</h1>
                <p className="text-xs text-gray-500">نظام إدارة المعلومات التربوية</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExportExcel}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-all shadow-sm hover:shadow-md"
              >
                <Download size={20} />
                <span>تصدير اكسل</span>
              </button>
              <button
                onClick={handleAddNew}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-all shadow-sm hover:shadow-md"
              >
                <Plus size={20} />
                <span>إضافة مدير جديد</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatsCard 
            title="إجمالي المدارس" 
            value={totalSchools} 
            icon={Building2} 
            colorClass="bg-blue-600" 
          />
          <StatsCard 
            title="الأبنية المملوكة" 
            value={ownedCount} 
            icon={SchoolIcon} 
            colorClass="bg-emerald-600" 
          />
          <StatsCard 
            title="الأبنية المستأجرة" 
            value={rentedCount} 
            icon={FileText} 
            colorClass="bg-amber-500" 
          />
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="relative w-full lg:w-1/3">
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <Search size={20} className="text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pr-10 pl-3 py-3 border border-gray-200 rounded-lg leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out sm:text-sm"
                placeholder="بحث باسم المدرسة، المدير، الرقم..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto items-center">
              
              <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
                <span className="text-sm text-gray-500 whitespace-nowrap">الجنس:</span>
                <div className="flex bg-gray-100 p-1 rounded-lg">
                  <button
                    onClick={() => setFilterGender('all')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filterGender === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    الكل
                  </button>
                  <button
                    onClick={() => setFilterGender('ذكر')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filterGender === 'ذكر' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    ذكر
                  </button>
                  <button
                    onClick={() => setFilterGender('انثى')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filterGender === 'انثى' ? 'bg-white text-pink-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    انثى
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
                <span className="text-sm text-gray-500 whitespace-nowrap">البناء:</span>
                <div className="flex bg-gray-100 p-1 rounded-lg">
                  <button
                    onClick={() => setFilterType('all')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filterType === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    الكل
                  </button>
                  <button
                    onClick={() => setFilterType('ملك')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filterType === 'ملك' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    ملك
                  </button>
                  <button
                    onClick={() => setFilterType('مستأجر')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filterType === 'مستأجر' ? 'bg-white text-amber-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    مستأجر
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">اسم المدرسة</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">المدير</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">البناء</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">الرقم الوزاري</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">رقم الهاتف</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSchools.length > 0 ? (
                  filteredSchools.map((school) => (
                    <tr key={school.id} className="hover:bg-blue-50/50 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg transition-colors ${school.gender === 'ذكر' ? 'bg-blue-100 text-blue-600 group-hover:bg-blue-200' : 'bg-pink-100 text-pink-600 group-hover:bg-pink-200'}`}>
                            <SchoolIcon size={18} />
                          </div>
                          <span className="font-medium text-gray-900">{school.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                         <div className="flex items-center gap-2">
                          <Users size={16} className={school.gender === 'ذكر' ? 'text-blue-400' : 'text-pink-400'} />
                          {school.principal}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          school.buildingType === 'ملك' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {school.buildingType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 font-mono text-sm">
                        {school.ministryId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 font-mono text-sm" dir="ltr">
                        <div className="flex items-center justify-end gap-2" title={school.phone}>
                           <span className="text-right">{school.phone}</span>
                           <Phone size={14} className="text-gray-400" />
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleEdit(school)}
                            className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors"
                            title="تعديل"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(school.id)}
                            className="p-1.5 text-red-600 hover:bg-red-100 rounded-md transition-colors"
                            title="حذف"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <div className="bg-gray-100 p-3 rounded-full">
                          <Search size={24} className="text-gray-400" />
                        </div>
                        <p className="text-lg font-medium">لا توجد نتائج مطابقة</p>
                        <p className="text-sm">حاول البحث بكلمات مختلفة أو قم بإضافة مدرسة جديدة</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 text-sm text-gray-500 flex justify-between items-center">
            <span>عرض {filteredSchools.length} من أصل {schools.length} مدرسة</span>
          </div>
        </div>
      </main>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialData={editingSchool}
      />

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="تأكيد الحذف"
        message="هل أنت متأكد من رغبتك في حذف هذا السجل؟ لا يمكن التراجع عن هذا الإجراء."
      />
    </div>
  );
};

export default App;