export interface School {
  id: string;
  name: string; // اسم المدرسة
  buildingType: 'ملك' | 'مستأجر'; // البناء
  principal: string; // المدير
  gender: 'ذكر' | 'انثى'; // جنس المدير
  ministryId: string; // الرقم الوزاري
  phone: string; // رقم الهاتف
}

export type SortField = 'name' | 'principal' | 'ministryId';
export type SortOrder = 'asc' | 'desc';
