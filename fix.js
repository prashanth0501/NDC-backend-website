const fs = require('fs');
const path = require('path');

const dir = path.join('c:/Users/X1/Desktop/NDC-NEW-ONE/NDC/ndc-web-main/src/components/DepartmentTabs');
const filesToFix = [
    'Activities.tsx', 'AdmissionProcess.tsx', 'BooksPatients.tsx', 
    'CourseDuration.tsx', 'HodMessage.tsx', 'Objectives.tsx', 
    'ProgrammeDetails.tsx', 'Research.tsx', 'SyllabusDetails.tsx'
];

for (const file of filesToFix) {
    const fullPath = path.join(dir, file);
    let content = fs.readFileSync(fullPath, 'utf8');
    
    // Find the useLiveData line
    const useLiveDataRegex = /const\s+\{[^}]+\}\s*=\s*useLiveData\(.*?\);/g;
    
    if (useLiveDataRegex.test(content) && !content.includes('return <Loader />')) {
        content = content.replace(useLiveDataRegex, match => `${match}\n\n  if (!isLive && !error) return <Loader />;\n`);
        fs.writeFileSync(fullPath, content);
        console.log(`Updated ${file}`);
    } else {
        console.log(`Skipped ${file}`);
    }
}
