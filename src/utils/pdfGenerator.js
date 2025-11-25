// Use dynamic import for better Vite compatibility
export const generatePDF = async (menuSections, quantities, selectedDate, getItemTotal, getSectionTotal, getGrandTotal) => {
  // Dynamically import jspdf
  let jsPDF;
  try {
    const jspdfModule = await import('jspdf');
    // jspdf 2.x exports jsPDF as named export, but check all possibilities
    jsPDF = jspdfModule.jsPDF || jspdfModule.default || jspdfModule;
    
    // If it's still not a constructor, try accessing it differently
    if (typeof jsPDF !== 'function' && jspdfModule.jsPDF) {
      jsPDF = jspdfModule.jsPDF;
    }
    
    if (!jsPDF || typeof jsPDF !== 'function') {
      console.error('jspdf module structure:', jspdfModule);
      throw new Error(`jsPDF constructor not found. Module keys: ${Object.keys(jspdfModule).join(', ')}`);
    }
  } catch (error) {
    console.error('Error importing jspdf:', error);
    throw new Error(`Failed to import jspdf: ${error.message}. Please ensure jspdf is installed: yarn add jspdf`);
  }
  
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  let yPosition = margin;

  // Helper function to add a new page if needed
  const checkPageBreak = (requiredSpace) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
      return true;
    }
    return false;
  };

  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Daily Expenses Report', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 10;

  // Date
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  const dateStr = selectedDate || new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  doc.text(`Date: ${dateStr}`, pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 15;

  // Line separator
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 10;

  // Define column widths (used across all sections and grand total)
  const colWidths = {
    name: (pageWidth - 2 * margin) * 0.4,
    qty: (pageWidth - 2 * margin) * 0.15,
    price: (pageWidth - 2 * margin) * 0.2,
    total: (pageWidth - 2 * margin) * 0.25
  };

  // Process each section
  Object.keys(menuSections).forEach((sectionKey, sectionIndex) => {
    const section = menuSections[sectionKey];
    const sectionItems = section.items.filter(item => quantities[item.id] > 0);
    
    // Only show section if it has items with quantity > 0
    if (sectionItems.length === 0) {
      return;
    }

    checkPageBreak(25);

    // Section Header
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 108, 255);
    doc.text(section.name.toUpperCase(), margin, yPosition);
    yPosition += 8;

    // Table Header
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    
    let xPos = margin;
    doc.text('Item Name', xPos, yPosition);
    xPos += colWidths.name;
    doc.text('Qty', xPos, yPosition, { align: 'right' });
    xPos += colWidths.qty;
    doc.text('Price', xPos, yPosition, { align: 'right' });
    xPos += colWidths.price;
    doc.text('Total', xPos, yPosition, { align: 'right' });
    yPosition += 5;

    // Line under header
    doc.setLineWidth(0.3);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 5;

    // Items
    doc.setFont('helvetica', 'normal');
    sectionItems.forEach(item => {
      checkPageBreak(10);
      const quantity = quantities[item.id] || 0;
      const itemTotal = getItemTotal(item.id, item.price);

      xPos = margin;
      doc.text(item.name, xPos, yPosition);
      xPos += colWidths.name;
      doc.text(quantity.toString(), xPos, yPosition, { align: 'right' });
      xPos += colWidths.qty;
      doc.text(`₹${item.price}`, xPos, yPosition, { align: 'right' });
      xPos += colWidths.price;
      doc.setFont('helvetica', 'bold');
      doc.text(`₹${itemTotal}`, xPos, yPosition, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      yPosition += 7;
    });

    // Section Total
    checkPageBreak(10);
    yPosition += 3;
    doc.setLineWidth(0.3);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 5;
    
    const sectionTotal = getSectionTotal(sectionKey);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`${section.name} Total:`, margin + colWidths.name + colWidths.qty + colWidths.price, yPosition, { align: 'right' });
    doc.text(`₹${sectionTotal}`, pageWidth - margin, yPosition, { align: 'right' });
    yPosition += 10;

    // Add spacing between sections
    if (sectionIndex < Object.keys(menuSections).length - 1) {
      yPosition += 5;
    }
  });

  // Grand Total
  checkPageBreak(20);
  yPosition += 10;
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 8;

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 108, 255);
  doc.text('GRAND TOTAL:', margin + colWidths.name + colWidths.qty + colWidths.price, yPosition, { align: 'right' });
  doc.setFontSize(16);
  doc.text(`₹${getGrandTotal()}`, pageWidth - margin, yPosition, { align: 'right' });

  // Footer
  const totalPages = doc.internal.pages.length - 1;
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(128, 128, 128);
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }

  // Generate filename with date
  const dateForFilename = selectedDate 
    ? selectedDate.replace(/\//g, '-')
    : new Date().toISOString().split('T')[0];
  const filename = `Daily-Expenses-${dateForFilename}.pdf`;

  // Save PDF
  doc.save(filename);
};

