
const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');

const approvalsPath = path.join(__dirname, '..', '..', 'approvals.csv');
const approvalsClassifiedPath = path.join(__dirname, '..', '..', 'approvals_classified.csv');
const factoryPurchasesPath = path.join(__dirname, '..', '..', 'factory_purchases_mapped_with_packing.csv');
const costSheetPath = path.join(__dirname, '..', '..', 'mapped_cost_sheet.csv');

const outputPath = path.join(__dirname, '..', 'public', 'data', 'approvals.json');

const parseDate = (dateString) => {
  if (!dateString) return null;
  
  const parts = dateString.split('-');
  if (parts.length === 3) {
    const part1 = parseInt(parts[0], 10);
    const part2 = parts[1];
    const part3 = parseInt(parts[2], 10);

    // Determine format: YYYY-MM-DD vs DD-MM-YY vs DD-Mon-YY
    let year, month, day;
    
    if (part1 > 1000) {
      // Format: YYYY-MM-DD (like 2024-07-31)
      year = part1;
      month = parseInt(part2, 10) - 1; // Convert to 0-based month
      day = part3;
    } else {
      // Format: DD-MM-YY or DD-Mon-YY (like 31-07-24 or 31-Jul-24)
      day = part1;
      year = part3;
      
      // Handle 2-digit years properly for pharmaceutical data
      if (year < 100) {
        year = 2000 + year;
      }
      
      if (isNaN(parseInt(part2, 10))) {
        // Month is a string e.g. Aug, Jul, Jan
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        month = monthNames.findIndex(m => m === part2);
        if (month === -1) {
          return null;
        }
      } else {
        // Month is a number
        month = parseInt(part2, 10) - 1; // Convert to 0-based month
      }
    }
    
    // Validate the parsed values
    if (!isNaN(day) && !isNaN(month) && !isNaN(year) && 
        day >= 1 && day <= 31 && month >= 0 && month < 12 && year >= 1900) {
        return new Date(year, month, day).toISOString();
    }
  }
  
  // Fallback for other formats if any
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? null : date.toISOString();
};


const readFile = (filePath) => {
    return new Promise((resolve, reject) => {
        fs.readFile(filePath, 'utf8', (err, data) => {
            if (err) return reject(err);
            Papa.parse(data, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => resolve(results.data),
                error: (error) => reject(error),
            });
        });
    });
};

const processData = async () => {
    try {
        const [approvals, approvalsClassified, factoryPurchases, costSheet] = await Promise.all([
            readFile(approvalsPath),
            readFile(approvalsClassifiedPath),
            readFile(factoryPurchasesPath),
            readFile(costSheetPath)
        ]);

        const approvalsMap = new Map();

        approvals.forEach(approval => {
            approvalsMap.set(approval.ID, {
                ...approval,
                therapeutic_segments: [],
                prescriber_profiles: [],
                llm_reasoning: '',
                costSheet: [],
                factoryPurchases: []
            });
        });

        approvalsClassified.forEach(classified => {
            if (approvalsMap.has(classified.ID)) {
                const approval = approvalsMap.get(classified.ID);
                approval.therapeutic_segments = classified.therapeutic_segments ? classified.therapeutic_segments.split(',').map(s => s.trim()) : [];
                approval.prescriber_profiles = classified.prescriber_profiles ? classified.prescriber_profiles.split(',').map(s => s.trim()) : [];
                approval.llm_reasoning = classified.llm_reasoning;
            }
        });

        costSheet.forEach(item => {
            try {
                const ids = JSON.parse(item.mapped_ids);
                ids.forEach(id => {
                    if (approvalsMap.has(id.toString())) {
                        approvalsMap.get(id.toString()).costSheet.push({
                            brandName: item['Brand Name'],
                            date: parseDate(item.Date),
                            packing: item.Packing,
                            billedRate: parseFloat(item['Billed Rate']) || 0,
                            lessGst12: parseFloat(item['Less GST 12%']) || 0,
                        });
                    }
                });
            } catch (e) {
                // console.error(`Could not parse mapped_ids in costSheet: ${item.mapped_ids}`);
            }
        });

        factoryPurchases.forEach(item => {
            try {
                const ids = JSON.parse(item.mapped_ids);
                ids.forEach(id => {
                    if (approvalsMap.has(id.toString())) {
                        approvalsMap.get(id.toString()).factoryPurchases.push({
                            name: item.Name,
                            date: parseDate(item.Vdt),
                            rate: parseFloat(item.Ntrate) || 0,
                            packing: item.Packing,
                            packingType: item.PackingType,
                        });
                    }
                });
            } catch (e) {
                // console.error(`Could not parse mapped_ids in factoryPurchases: ${item.mapped_ids}`);
            }
        });
        
        // Sort rates by date
        approvalsMap.forEach(approval => {
            approval.costSheet.sort((a, b) => new Date(b.date) - new Date(a.date));
            approval.factoryPurchases.sort((a, b) => new Date(b.date) - new Date(a.date));
        });

        const finalData = Array.from(approvalsMap.values());

        fs.writeFileSync(outputPath, JSON.stringify(finalData, null, 2));
        console.log('Data processing complete. Output written to', outputPath);

    } catch (error) {
        console.error('Error processing data:', error);
    }
};

processData();
