import ExcelJS from 'exceljs';

export async function exportToExcel(leads) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Leads');
  
  // Headers
  const headers = [
    'Company Name', 'Phone', 'Email', 'Website', 'Address', 
    'Instagram', 'Facebook', 'LinkedIn', 'Map URL'
  ];
  worksheet.addRow(headers);
  
  // Data rows
  leads.forEach(lead => {
    worksheet.addRow([
      lead.company_name,
      lead.phone,
      lead.email,
      lead.website,
      lead.address,
      lead.instagram,
      lead.facebook,
      lead.linkedin,
      lead.map_url
    ]);
  });
  
  // Style header
  worksheet.getRow(1).font = { bold: true };
  
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
}
