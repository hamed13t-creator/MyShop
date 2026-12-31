import fs from 'fs'; const a=await import('../../models3d.js'),b=await import('../../toys3d.js'); fs.writeFileSync('/tmp/work/models.json',JSON.stringify({...a.MODELS,...b.MODELS2}));
