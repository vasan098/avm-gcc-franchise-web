window.AVM = window.AVM || {};

AVM.state = {
  searchTerm: "",
  sortMode: "sr",
  activeFilters: { technology: new Set(), category: new Set(), sample: new Set(), priceBand: new Set(), lab: new Set(), fasting: new Set() },
  dubaiGroupProductIds: null,
  cart: new Set(),
  cartPackages: new Set(),
  customerView: false,
  discountedPrice: null,
  currentPage: 1,
  pageSize: (AVM.CONFIG && AVM.CONFIG.DEFAULT_PAGE_SIZE) || 25,
};

(function () {
  const TECHNOLOGIES = [
    { id: "photometry", label: "Photometry", fg: "#0B3E66", bd: "#1E63B4", bg: "#DDEAF7" },
    { id: "clia", label: "C.L.I.A", fg: "#0E2238", bd: "#2C4863", bg: "#E1E7EC" },
    { id: "ise", label: "I.S.E", fg: "#1E5631", bd: "#2F8F4E", bg: "#DFF3E3" },
    { id: "hplc-fia", label: "H.P.L.C / FIA", fg: "#7A4E14", bd: "#B96E1D", bg: "#FBEAD3" },
    { id: "hematology", label: "Hematology", fg: "#7A3223", bd: "#B44637", bg: "#F5DFD9" },
    { id: "microscopy-pathology", label: "Microscopy & Clinical Pathology", fg: "#1F4260", bd: "#3C6E96", bg: "#DCE9F3" },
    { id: "lcms-ms", label: "LC-MS / GC-MS", fg: "#5C1D82", bd: "#8E38C4", bg: "#F3E8FA" },
    { id: "icp-ms", label: "ICP-MS", fg: "#005A60", bd: "#028790", bg: "#DFF5F7" },
    { id: "molecular-genetics-pcr-ngs", label: "Molecular Genetics / PCR & NGS", fg: "#0F766E", bd: "#14B8A6", bg: "#CCFBF1" },
    { id: "ihc", label: "IHC (Immunohistochemistry)", fg: "#9A3412", bd: "#EA580C", bg: "#FFEDD5" },
    { id: "elisa-eia", label: "ELISA / EIA", fg: "#1D4ED8", bd: "#3B82F6", bg: "#DBEAFE" },
    { id: "flow-cytometry", label: "Flow Cytometry", fg: "#6D28D9", bd: "#8B5CF6", bg: "#EDE9FE" },
    { id: "turbidimetry-nephelometry", label: "Immunoturbidimetry & Nephelometry", fg: "#4338CA", bd: "#6366F1", bg: "#E0E7FF" },
    { id: "specialised-biofunctional", label: "Specialised / Bio-Functional", fg: "#334155", bd: "#64748B", bg: "#F1F5F9" },
    { id: "electrophoresis-immunofixation", label: "Electrophoresis & Immunofixation", fg: "#831843", bd: "#DB2777", bg: "#FCE7F3" },
    { id: "rapid-strip-poc", label: "Rapid / Strip / POC", fg: "#713F12", bd: "#CA8A04", bg: "#FEF9C3" }
  ];

  function normalizeTech(t) {
    if (!t) return 'Specialised / Bio-Functional';
    const s = String(t).trim();
    const exact = TECHNOLOGIES.find(x => x.label.toLowerCase() === s.toLowerCase() || x.id.toLowerCase() === s.toLowerCase());
    if (exact) return exact.label;

    const clean = s.toLowerCase().replace(/\./g, '');
    if (/ihc|immunohist/i.test(clean)) return 'IHC (Immunohistochemistry)';
    if (/clia|eclia|chemilum/i.test(clean)) return 'C.L.I.A';
    if (/pcr|sequenc|ngs|dna|rna|karyotyp|cytogen|fish|real time|tandem repeat/i.test(clean)) return 'Molecular Genetics / PCR & NGS';
    if (/flow cytomet/i.test(clean)) return 'Flow Cytometry';
    if (/lcms|lc-ms|gcms|gc-ms|tandem mass|ms\/ms|mass spec|tms/i.test(clean)) return 'LC-MS / GC-MS';
    if (/icp-ms|icp/i.test(clean)) return 'ICP-MS';
    if (/hplc|fia/i.test(clean)) return 'H.P.L.C / FIA';
    if (/elisa|eia/i.test(clean)) return 'ELISA / EIA';
    if (/turbidimet|nephelomet/i.test(clean)) return 'Immunoturbidimetry & Nephelometry';
    if (/microscop|cytology|histopath|lbc|biopsy|manual|cytochem/i.test(clean)) return 'Microscopy & Clinical Pathology';
    if (/photometr|spectro|biochemi|enzym|kinetic/i.test(clean)) return 'Photometry';
    if (/electrophor|immunofix/i.test(clean)) return 'Electrophoresis & Immunofixation';
    if (/ise|ion selective/i.test(clean)) return 'I.S.E';
    if (/hematol|coagul|cell counter/i.test(clean)) return 'Hematology';
    if (/rapid|card|strip|guaiac/i.test(clean)) return 'Rapid / Strip / POC';
    return 'Specialised / Bio-Functional';
  }

  function getTechObj(t) {
    const label = normalizeTech(t);
    return TECHNOLOGIES.find(x => x.label === label) || TECHNOLOGIES[13];
  }
  const SAMPLES = [
    {
      "id": "serum",
      "label": "Serum"
    },
    {
      "id": "fluoride",
      "label": "Fluoride"
    },
    {
      "id": "edta",
      "label": "EDTA"
    },
    {
      "id": "urine",
      "label": "Urine"
    },
    {
      "id": "dbs",
      "label": "DBS"
    },
    {
      "id": "sebl",
      "label": "Serum / Whole Blood"
    }
  ];
  const CATEGORIES = [
    {
      "id": "diabetes",
      "label": "Diabetes"
    },
    {
      "id": "liver-function",
      "label": "Liver Function"
    },
    {
      "id": "kidney-function",
      "label": "Kidney Function"
    },
    {
      "id": "electrolytes",
      "label": "Electrolytes"
    },
    {
      "id": "pancreatic-function",
      "label": "Pancreatic Function"
    },
    {
      "id": "metabolic-disorder",
      "label": "Metabolic Disorder"
    },
    {
      "id": "lipid-profile",
      "label": "Lipid Profile"
    },
    {
      "id": "thyroid",
      "label": "Thyroid"
    },
    {
      "id": "iron-studies",
      "label": "Iron Studies"
    },
    {
      "id": "vitamins",
      "label": "Vitamins"
    },
    {
      "id": "cardiac",
      "label": "Cardiac Marker"
    },
    {
      "id": "reproductive-hormones",
      "label": "Reproductive & Endocrine Hormones"
    },
    {
      "id": "pregnancy",
      "label": "Pregnancy"
    },
    {
      "id": "tumor-markers",
      "label": "Tumor Markers"
    },
    {
      "id": "infectious-disease",
      "label": "Infectious Disease"
    },
    {
      "id": "bone-metabolism",
      "label": "Bone Metabolism"
    },
    {
      "id": "allergy-immunology",
      "label": "Allergy"
    },
    {
      "id": "general-biochemistry",
      "label": "General Biochemistry"
    },
    {
      "id": "hematology",
      "label": "Hematology"
    },
    {
      "id": "urine",
      "label": "Urine"
    },
    {
      "id": "stress-hormone",
      "label": "Stress Hormone"
    },
    {
      "id": "thyroid-autoimmune",
      "label": "Thyroid Autoimmune"
    },
    {
      "id": "arthritis-autoimmune",
      "label": "Arthritis Autoimmune"
    },
    {
      "id": "infertility",
      "label": "Infertility"
    },
    {
      "id": "toxic-elements",
      "label": "Toxic & Trace Elements"
    },
    {
      "id": "torch-panel",
      "label": "TORCH Infections"
    },
    {
      "id": "maternal-fetal",
      "label": "Maternal & Fetal Screening"
    },
    {
      "id": "autoimmune",
      "label": "Autoimmune & Immunology"
    },
    {
      "id": "special-chemistry",
      "label": "Special Chemistry"
    },
    {
      "id": "tdm",
      "label": "Therapeutic Drug Monitoring"
    }
  ];
  const DEPARTMENTS = [
    {
      "id": "biochemistry",
      "label": "Biochemistry"
    },
    {
      "id": "immunoassay",
      "label": "Immunoassay / Serology"
    },
    {
      "id": "hematology",
      "label": "Hematology"
    },
    {
      "id": "clinical-pathology",
      "label": "Clinical Pathology"
    }
  ];
  const PARAMETERS = [
    {
      "id": "PAR_CHOL",
      "name": "Total Cholesterol",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_TRIG",
      "name": "Triglycerides",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_HDL",
      "name": "HDL Cholesterol",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_LDL",
      "name": "LDL Cholesterol",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_VLDL",
      "name": "VLDL Cholesterol (calculated)",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_CHOL_HDL_RATIO",
      "name": "Cholesterol / HDL Ratio (calculated)",
      "unit": "ratio"
    },
    {
      "id": "PAR_BILT",
      "name": "Bilirubin - Total",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_BILD",
      "name": "Bilirubin - Direct",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_BILI",
      "name": "Bilirubin - Indirect (calculated)",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_SGOT",
      "name": "SGOT (AST)",
      "unit": "U/L"
    },
    {
      "id": "PAR_SGPT",
      "name": "SGPT (ALT)",
      "unit": "U/L"
    },
    {
      "id": "PAR_ALKP",
      "name": "Alkaline Phosphatase",
      "unit": "U/L"
    },
    {
      "id": "PAR_GGT",
      "name": "GGT",
      "unit": "U/L"
    },
    {
      "id": "PAR_PROT",
      "name": "Total Protein",
      "unit": "g/dL"
    },
    {
      "id": "PAR_SALB",
      "name": "Albumin",
      "unit": "g/dL"
    },
    {
      "id": "PAR_GLOB",
      "name": "Globulin (calculated)",
      "unit": "g/dL"
    },
    {
      "id": "PAR_AG_RATIO",
      "name": "A:G Ratio (calculated)",
      "unit": "ratio"
    },
    {
      "id": "PAR_UREA",
      "name": "Blood Urea",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_BUN",
      "name": "Blood Urea Nitrogen",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_SCRE",
      "name": "Serum Creatinine",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_URIC",
      "name": "Uric Acid",
      "unit": "mg/dL"
    },
    {
      "id": "PAR_BUN_CRE_RATIO",
      "name": "BUN / Creatinine Ratio (calculated)",
      "unit": "ratio"
    },
    {
      "id": "PAR_HB",
      "name": "Hemoglobin",
      "unit": "g/dL"
    },
    {
      "id": "PAR_RBC",
      "name": "Red Blood Cell Count",
      "unit": "mill/cumm"
    },
    {
      "id": "PAR_HCT",
      "name": "Hematocrit",
      "unit": "%"
    },
    {
      "id": "PAR_MCV",
      "name": "Mean Corpuscular Volume",
      "unit": "fL"
    },
    {
      "id": "PAR_MCH",
      "name": "Mean Corpuscular Hemoglobin",
      "unit": "pg"
    },
    {
      "id": "PAR_MCHC",
      "name": "Mean Corpuscular Hemoglobin Concentration",
      "unit": "g/dL"
    },
    {
      "id": "PAR_RDW_SD",
      "name": "Red Cell Distribution Width – Standard Deviation",
      "unit": "fL"
    },
    {
      "id": "PAR_RDW_CV",
      "name": "Red Cell Distribution Width – Coefficient of Variation",
      "unit": "%"
    },
    {
      "id": "PAR_WBC",
      "name": "White Blood Cell Count",
      "unit": "/cumm"
    },
    {
      "id": "PAR_NEUT",
      "name": "Neutrophils",
      "unit": "%"
    },
    {
      "id": "PAR_LYMPH",
      "name": "Lymphocytes",
      "unit": "%"
    },
    {
      "id": "PAR_MONO",
      "name": "Monocytes",
      "unit": "%"
    },
    {
      "id": "PAR_EOS",
      "name": "Eosinophils",
      "unit": "%"
    },
    {
      "id": "PAR_BASO",
      "name": "Basophils",
      "unit": "%"
    },
    {
      "id": "PAR_IG",
      "name": "Immature Granulocytes",
      "unit": "%"
    },
    {
      "id": "PAR_NRBC",
      "name": "Nucleated Red blood cells percentage",
      "unit": "%"
    },
    {
      "id": "PAR_NEUT_ABS",
      "name": "Neutrophils – Absolute Count",
      "unit": "/cumm"
    },
    {
      "id": "PAR_LYMPH_ABS",
      "name": "Lymphocytes – Absolute Count",
      "unit": "/cumm"
    },
    {
      "id": "PAR_MONO_ABS",
      "name": "Monocytes – Absolute Count",
      "unit": "/cumm"
    },
    {
      "id": "PAR_EOS_ABS",
      "name": "Eosinophils – Absolute Count",
      "unit": "/cumm"
    },
    {
      "id": "PAR_BASO_ABS",
      "name": "Basophils – Absolute Count",
      "unit": "/cumm"
    },
    {
      "id": "PAR_IG_ABS",
      "name": "Immature Granulocytes – Absolute Count",
      "unit": "/cumm"
    },
    {
      "id": "PAR_NRBC_ABS",
      "name": "Nucleated Red blood cells percentage - Absolute count",
      "unit": "/cumm"
    },
    {
      "id": "PAR_PLT",
      "name": "Platelet Count",
      "unit": "/cumm"
    },
    {
      "id": "PAR_MPV",
      "name": "Mean Platelet Volume",
      "unit": "fL"
    },
    {
      "id": "PAR_PDW",
      "name": "Platelet Distribution Width",
      "unit": "fL"
    },
    {
      "id": "PAR_PLCR",
      "name": "Platelet Large Cell Ratio",
      "unit": "%"
    },
    {
      "id": "PAR_PCT",
      "name": "Plateletcrit",
      "unit": "%"
    }
  ];
  const TEST_PARAMETERS = {
    "CBC": [
      "PAR_HB",
      "PAR_RBC",
      "PAR_HCT",
      "PAR_MCV",
      "PAR_MCH",
      "PAR_MCHC",
      "PAR_RDW_SD",
      "PAR_RDW_CV",
      "PAR_WBC",
      "PAR_NEUT",
      "PAR_LYMPH",
      "PAR_MONO",
      "PAR_EOS",
      "PAR_BASO",
      "PAR_IG",
      "PAR_NRBC",
      "PAR_NEUT_ABS",
      "PAR_LYMPH_ABS",
      "PAR_MONO_ABS",
      "PAR_EOS_ABS",
      "PAR_BASO_ABS",
      "PAR_IG_ABS",
      "PAR_NRBC_ABS",
      "PAR_PLT",
      "PAR_MPV",
      "PAR_PDW",
      "PAR_PLCR",
      "PAR_PCT"
    ]
  };

  const techMap = {
    'PHOTOMETRY': 'photometry',
    'I.S.E': 'ise',
    'C.L.I.A': 'clia',
    'E.C.L.I.A': 'clia',
    'H.P.L.C': 'hplc-fia',
    'HPLC': 'hplc-fia',
    'FIA': 'hplc-fia',
    'HEMATOLOGY': 'hematology',
    'MICROSCOPY': 'microscopy-pathology',
    'MICROSCOPY & CLINICAL PATHOLOGY': 'microscopy-pathology',
    'LCMS-MS': 'lcms-ms',
    'LC-MS / GC-MS': 'lcms-ms',
    'ICP-MS': 'icp-ms',
    'MANUAL': 'microscopy-pathology',
    'ELISA': 'elisa-eia',
    'ELISA / EIA': 'elisa-eia',
    'FLOW CYTOMETRY': 'flow-cytometry',
    'TURBIDIMETRY': 'turbidimetry-nephelometry',
    'SPECIALISED': 'specialised-biofunctional',
    'ELECTROPHORESIS': 'electrophoresis-immunofixation',
    'RAPID': 'rapid-strip-poc'
  };

  const sampleMap = {
    'SERUM': 'serum',
    'FLUORIDE': 'fluoride',
    'EDTA': 'edta',
    'URINE': 'urine',
    'DBS': 'dbs',
    'SEBL': 'sebl'
  };

  function formatTitle(s) {
    if (!s) return '';
    const acronyms = new Set(['IGG', 'IGM', 'IGA', 'AFP', 'CEA', 'PSA', 'FPSA', 'NSE', 'HE4', 'DHEA-S', 'DHEA',
      'ACTH', 'PTH', 'HGH', 'AMH', 'FSH', 'LH', 'PRL', 'TSH', 'FT3', 'FT4', 'TT3', 'TT4',
      'T3', 'T4', 'FBHCG', 'PAPPA', 'BHCG', 'UE3', 'E3', 'CK-MB', 'CPK', 'BNP', 'PROBNP',
      'P1NP', 'IL-6', 'PCT', 'TB', 'EBV', 'HAV', 'HEV', 'HBEAG', 'HBSAG',
      'ADA', 'LCMS-MS', 'ICP-MS', 'EDTA', 'DBS', 'CBC', 'CUA', 'HBA1C', 'FBS', 'PPBS',
      'RBS', 'LDH', 'GGT', 'SGOT', 'SGPT', 'AST', 'ALT', 'TIBC', 'UIBC', 'EGFR', 'BUN',
      'CRP', 'RF', 'AMA', 'SHBG', 'CHE', 'NAG', 'ACE', 'SAA', 'IGF-1', 'ICA', 'IAA',
      'EPO', 'IGRA', 'CO2', 'CO₂', 'DIFF', 'A']);
    const words = String(s).trim().split(/\s+/);
    let res = words.map(w => {
      const clean = w.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (acronyms.has(clean)) return w.toUpperCase();
      if (w.length > 1 && w === w.toUpperCase()) return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
      return w;
    }).join(' ');
    // Ensure any letters inside parentheses (...) are uppercase (e.g. (CRP), (A), (DHEA-S))
    res = res.replace(/\(([^)]+)\)/g, (match, inner) => `(${inner.toUpperCase().trim()})`);
    return res;
  }

  function stripParenthesesCount(name) {
    return String(name || '').replace(/\s*\(\s*(?:\d+|\d+\+\d+|T\d+)\s*\)\s*$/i, '').trim();
  }

  function cleanProfileTitle(name) {
    const stripped = stripParenthesesCount(name);
    const words = stripped.split(/\s+/);
    let res = words.map(w => {
      const u = w.toUpperCase();
      if (['AVM', 'ERP', 'BMP', 'SMP', 'AMP', 'PCOD', 'DM', 'TM', 'QM'].includes(u)) return u;
      if (['and', 'with', 'to', 'for', 'of', 'in'].includes(w.toLowerCase())) return w.toLowerCase();
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    }).join(' ');

    // Ensure abbreviations/acronyms inside brackets () are uppercase (e.g. (ERP), (BMP), (SMP), (AMP))
    res = res.replace(/\(([^)]+)\)/g, (match, inner) => {
      const trimmed = inner.trim();
      if (/\bweeks\b/i.test(trimmed)) {
        return '(' + trimmed.replace(/\bweeks\b/i, 'Weeks') + ')';
      }
      return '(' + trimmed.toUpperCase() + ')';
    });

    return res;
  }

  function getCrlCategory(code, desc) {
    const c = String(code || '').toUpperCase();
    const d = String(desc || '').toLowerCase();
    if (c.startsWith('BTE')) return ['toxic-elements', 'biochemistry'];
    if (c.startsWith('TX_') || c.startsWith('CM_') || c.startsWith('HS') || c.startsWith('RB_') || c.startsWith('HC_')) {
      return ['torch-panel', 'immunoassay'];
    }
    if (['measles', 'mumps', 'ebv', 'hav', 'hev', 'dengue', 'syphilis', 'tb', 'h.pylori', 'varicella', 'covid', 'sars', 'hepatitis'].some(k => d.includes(k))) {
      return ['infectious-disease', 'immunoassay'];
    }
    if (['afp', 'ca 19', 'ca 15', 'ca 72', 'cyfra', 'psa', 'nse', 'he4', 'pivka', 'tumor'].some(k => d.includes(k))) {
      return ['tumor-markers', 'immunoassay'];
    }
    if (d.includes('vitamin') || d.includes('vit')) {
      return ['vitamins', 'biochemistry'];
    }
    if (['testosterone', 'estriol', 'progesterone', 'dhea', 'growth hormone', 'acth', 'aldosterone', 'renin', 'androstenedione', 'proinsulin'].some(k => d.includes(k))) {
      return ['reproductive-hormones', 'immunoassay'];
    }
    if (['estriol', 'inhibin', 'fbhcg', 'pappa', 'double marker', 'triple marker'].some(k => d.includes(k))) {
      return ['maternal-fetal', 'immunoassay'];
    }
    if (['anti nuclear', 'ana', 'dsdna', 'tissue transglutaminase', 'islet', 'anti-gad', 'iaa', 'scl-70'].some(k => d.includes(k))) {
      return ['autoimmune', 'immunoassay'];
    }
    if (['pth', 'ostase', 'osteocalcin', 'p1np', 'b-ctx', 'calcitonin'].some(k => d.includes(k))) {
      return ['bone-metabolism', 'immunoassay'];
    }
    if (['troponin', 'ck-mb', 'probnp', 'd dimer'].some(k => d.includes(k))) {
      return ['cardiac', 'immunoassay'];
    }
    if (['cyclosporine', 'tacrolimus', 'digoxin'].some(k => d.includes(k))) {
      return ['tdm', 'immunoassay'];
    }
    if (['thyroglobulin', 'tsh receptor', 'anti-tg', 'anti-tpo', 't3', 't4', 'tsh', 'thyroid'].some(k => d.includes(k))) {
      return ['thyroid', 'immunoassay'];
    }
    if (['diabetes', 'glucose', 'insulin', 'c-peptide', 'gad', 'islet'].some(k => d.includes(k))) {
      return ['diabetes', 'immunoassay'];
    }
    if (['liver', 'hepat', 'bile', 'bilirubin', 'copper'].some(k => d.includes(k))) {
      return ['liver-function', 'immunoassay'];
    }
    if (['creatinine', 'cystatin', 'kidney', 'renal'].some(k => d.includes(k))) {
      return ['kidney-function', 'immunoassay'];
    }
    return ['special-chemistry', 'biochemistry'];
  }

  function getLplCategory(code, desc) {
    const c = String(code || '').toUpperCase();
    const d = String(desc || '').toLowerCase();

    // Diabetes
    if (['FBS', 'PPBS', 'RBS', 'GLUC', 'HBA1C', 'A1C', 'INS', 'MICRO'].some(k => c === k || c.startsWith(k)) ||
      ['glucose', 'sugar', 'hba1c', 'glycated', 'insulin', 'microalbumin'].some(k => d.includes(k))) {
      return 'diabetes';
    }
    // Thyroid
    if (['TSH', 'UTSH', 'T3', 'T4', 'TT3', 'TT4', 'FT3', 'FT4', 'ATPO', 'ATG'].some(k => c === k || c.startsWith(k)) ||
      ['thyroid', 'tsh', 'triiodothyronine', 'thyroxine'].some(k => d.includes(k))) {
      return 'thyroid';
    }
    // Liver Function
    if (['SGOT', 'SGPT', 'ALT', 'AST', 'ALKP', 'ALP', 'GGT', 'GGTP', 'BILI', 'BILT', 'BILD', 'PROT', 'SALB', 'ALB', 'GLOB', 'AGR'].some(k => c === k || c.startsWith(k)) ||
      ['liver', 'bilirubin', 'transaminase', 'sgot', 'sgpt', 'alkaline phosphatase', 'ggt', 'protein', 'albumin'].some(k => d.includes(k))) {
      return 'liver-function';
    }
    // Kidney Function
    if (['UREA', 'BUN', 'CREA', 'SCRE', 'URIC', 'EGFR', 'BCR'].some(k => c === k || c.startsWith(k)) ||
      ['kidney', 'renal', 'creatinine', 'urea', 'uric acid', 'bun'].some(k => d.includes(k))) {
      return 'kidney-function';
    }
    // Lipid Profile
    if (['CHOL', 'HCHO', 'TRIG', 'HDL', 'LDL', 'VLDL', 'LIPID', 'APOA', 'APOB'].some(k => c === k || c.startsWith(k)) ||
      ['cholesterol', 'triglyceride', 'lipid', 'lipoprotein'].some(k => d.includes(k))) {
      return 'lipid-profile';
    }
    // Cardiac
    if (['TROP', 'CKMB', 'CPK', 'LDH', 'HSCRP', 'NTPROBNP', 'MYO'].some(k => c === k || c.startsWith(k)) ||
      ['troponin', 'cardiac', 'creatine kinase', 'ck-mb', 'pro-bnp'].some(k => d.includes(k))) {
      return 'cardiac';
    }
    // Vitamins
    if (['VIT', 'VITB', 'VITD', 'VITDC', 'VITD3', 'B12', 'FOL'].some(k => c === k || c.startsWith(k)) ||
      ['vitamin', 'folate', 'b12', 'hydroxyvitamin'].some(k => d.includes(k))) {
      return 'vitamins';
    }
    // Iron Studies
    if (['IRON', 'TIBC', 'UIBC', 'FERR', 'TRAN'].some(k => c === k || c.startsWith(k)) ||
      ['iron', 'ferritin', 'transferrin'].some(k => d.includes(k))) {
      return 'iron-studies';
    }
    // Electrolytes
    if (['NA', 'K', 'CL', 'ELEC', 'SOD', 'POT', 'CHLO', 'BIC'].some(k => c === k || c.startsWith(k)) ||
      ['electrolyte', 'sodium', 'potassium', 'chloride', 'bicarbonate'].some(k => d.includes(k))) {
      return 'electrolytes';
    }
    // Hematology
    if (['CBC', 'HB', 'ESR', 'BG', 'PS', 'PLATE'].some(k => c === k || c.startsWith(k)) ||
      ['hemoglobin', 'blood count', 'esr', 'hematology', 'smear', 'platelet'].some(k => d.includes(k))) {
      return 'hematology';
    }
    // Pancreatic
    if (['AMYL', 'LIPA'].some(k => c === k || c.startsWith(k)) || ['amylase', 'lipase'].some(k => d.includes(k))) {
      return 'pancreatic-function';
    }
    // Bone / Minerals
    if (['CALC', 'PHOS', 'MG'].some(k => c === k || c.startsWith(k)) || ['calcium', 'phosphorus', 'magnesium'].some(k => d.includes(k))) {
      return 'bone-metabolism';
    }
    return 'general-biochemistry';
  }

  function parseWorkbook(wb) {
    // If workbook contains the new consolidated sheets 'B2B TESTS' and 'B2B PROFILE'
    if (wb.Sheets['B2B TESTS']) {
      const b2bSheet = wb.Sheets['B2B TESTS'];
      const testRows = window.XLSX.utils.sheet_to_json(b2bSheet, { header: 1 });
      const allTests = [];

      for (let r = 1; r < testRows.length; r++) {
        const row = testRows[r];
        if (!row || row[0] === undefined || row[0] === null || row[0] === '') continue;
        const sr = Number(row[0]);
        const rawCode = String(row[1] || '').trim();
        const desc = String(row[2] || '').trim();
        const techRaw = String(row[3] || 'PHOTOMETRY').trim().toUpperCase();
        const sampleRaw = String(row[4] || 'SERUM').trim().toUpperCase();
        const b2b = row[5] !== undefined && row[5] !== null ? Math.round(Number(row[5])) : 0;
        const b2c = row[6] !== undefined && row[6] !== null ? Math.round(Number(row[6])) : 0;
        const analyzer = row[7] ? String(row[7]).trim() : null;
        const categoryRaw = String(row[8] || 'LPL').trim().toUpperCase();
        const isCrl = categoryRaw === 'CRL';
        const cra = Math.round(b2c - b2b);

        let code = rawCode;
        let displayCode = rawCode;
        if (isCrl && code.toUpperCase() === 'CA199') {
          code = 'CA199_CRL';
          displayCode = 'CA199';
        }

        let fasting = null;
        const dLower = desc.toLowerCase();
        if (dLower.includes('fasting') || rawCode.toUpperCase() === 'FBS') {
          fasting = true;
        } else if (dLower.includes('postprandial') || dLower.includes('ppbs') || dLower.includes('random')) {
          fasting = false;
        }

        // Requirement 3: Keep name exactly as given in today's Excel, not proper case
        // Requirement 2: Add * in all CRL tests and profile
        let name = desc;
        if (isCrl && !name.endsWith('*')) {
          name = name + '*';
        }

        const aliases = [name, desc, rawCode];
        if (displayCode !== code) aliases.push(code);
        if (name.endsWith('*')) aliases.push(desc.replace(/\*$/, '').trim());

        const [catId, deptId] = isCrl
          ? getCrlCategory(rawCode, desc)
          : [getLplCategory(rawCode, desc), 'biochemistry'];

        allTests.push({
          sr,
          code,
          displayCode,
          name,
          aliases,
          tech: getTechObj(techRaw).label,
          techId: getTechObj(techRaw).id,
          sampleId: sampleMap[sampleRaw] || 'serum',
          b2b,
          b2c,
          cprt: 0,
          cra,
          b2b_usd: AVM.convertInrToUsd ? AVM.convertInrToUsd(b2b) : Math.round((Math.round(b2b / 10) * 10) / 80 * 100) / 100,
          b2c_usd: AVM.convertInrToUsd ? AVM.convertInrToUsd(b2c) : Math.round((Math.round(b2c / 10) * 10) / 80 * 100) / 100,
          cra_usd: Math.round(((AVM.convertInrToUsd ? AVM.convertInrToUsd(b2c) : Math.round((Math.round(b2c / 10) * 10) / 80 * 100) / 100) - (AVM.convertInrToUsd ? AVM.convertInrToUsd(b2b) : Math.round((Math.round(b2b / 10) * 10) / 80 * 100) / 100)) * 100) / 100,
          categoryId: catId,
          departmentId: deptId,
          displayOrder: sr,
          fastingRequired: fasting,
          homeCollection: true,
          reportType: "Digital",
          container: null,
          sampleVolume: null,
          tat: null,
          analyzer,
          processedAt: isCrl ? "CRL" : "LPL",
          active: true
        });
      }

      const allByCode = {};
      allTests.forEach(t => {
        allByCode[t.code.toUpperCase()] = t;
        if (t.displayCode) allByCode[t.displayCode.toUpperCase()] = t;
      });

      const packages = [];
      const profSheet = wb.Sheets['B2B PROFILE'];
      if (profSheet) {
        const profRows = window.XLSX.utils.sheet_to_json(profSheet, { header: 1 });

        const bmpCodes = ['ALKP', 'BILT', 'BILD', 'GGT', 'SGOT', 'SGPT', 'PROT', 'SALB', 'BUN', 'CALC', 'URIC', 'SCRE', 'UREA', 'IRON', 'TIBC', 'UTSH', 'A1C', 'CBC'];
        const smpCodes = [...bmpCodes, 'SOD', 'POT', 'CHL', 'AMYL', 'LASE', 'SEZN', 'SECU', 'MG', 'PHOS', 'LDH', 'BKETO', 'FRUCT', 'TT3', 'TT4', 'FT3', 'FT4', 'AMA'];
        const ampCodes = [...smpCodes, 'APOA', 'APOB', 'LPA', 'CRP', 'HOMO', 'CPK'];
        const cvpCodes = ['VITA', 'VITDC', 'VITD3', 'VITE', 'VITK', 'VITB1', 'VITB2', 'VITB3', 'VITB5', 'VITB6', 'VITB7', 'VITB9', 'VITB'];
        const lipidCodes = ['CHOL', 'TRIG', 'HCHO', 'LDL'];
        const lftCodes = ['PROT', 'SALB', 'ALKP', 'BILD', 'BILT', 'SGPT', 'SGOT', 'GGT'];
        const kftCodes = ['BUN', 'CALC', 'SCRE', 'URIC', 'UREA'];

        function expandContentsTokens(rawStr) {
          const rawTokens = String(rawStr || '').replace(/\+/g, ',').replace(/;/g, ',').split(',').map(s => s.trim()).filter(Boolean);
          const expanded = [];
          for (const rawTok of rawTokens) {
            const uTok = rawTok.toUpperCase();
            if (uTok.includes('AVM 1 PROFILE') || uTok === 'AVM1P') {
              expanded.push('UTSH', ...lipidCodes, ...lftCodes, ...kftCodes, 'IRON', 'TIBC', 'MG', 'PHOS');
            } else if (uTok.includes('AVM 2 PROFILE') || uTok === 'AVM2P') {
              expanded.push('UTSH', ...lipidCodes, ...lftCodes, ...kftCodes, 'IRON', 'TIBC', 'MG', 'PHOS', 'AMYL', 'LASE', 'A1C', 'CBC');
            } else if (uTok.includes('AVM 3 PROFILE') || uTok === 'AVM3P') {
              expanded.push('UTSH', ...lipidCodes, ...lftCodes, ...kftCodes, 'IRON', 'TIBC', 'MG', 'PHOS', 'AMYL', 'LASE', 'A1C', 'CBC', 'VITB', 'VITDC', 'FERR', 'SECU', 'SEZN');
            } else if (uTok.includes('AVM 4 PROFILE') || uTok === 'AVM4P') {
              expanded.push('UTSH', ...lipidCodes, ...lftCodes, ...kftCodes, 'IRON', 'TIBC', 'MG', 'PHOS', 'AMYL', 'LASE', 'A1C', 'CBC', 'VITB', 'VITDC', 'FERR', 'SECU', 'SEZN', 'APOA', 'APOB', 'LPA', 'HSCPRP');
            } else if (uTok.includes('AVM 5 PROFILE') || uTok === 'AVM5P') {
              expanded.push('UTSH', ...lipidCodes, ...lftCodes, ...kftCodes, 'IRON', 'TIBC', 'MG', 'PHOS', 'AMYL', 'LASE', 'A1C', 'CBC', 'VITB', 'VITDC', 'FERR', 'SECU', 'SEZN', 'APOA', 'APOB', 'LPA', 'HSCPRP', 'HOMO', 'BKETO', 'FRUCT', 'RFAC', 'FOLI');
            } else if (uTok === 'BMP' || uTok.includes('BASIC METABOLIC') || uTok.includes('STANDARD BIO PROFILE')) {
              expanded.push(...bmpCodes);
            } else if (uTok === 'SMP' || uTok.includes('STANDARD METABOLIC')) {
              expanded.push(...smpCodes);
            } else if (uTok === 'AMP' || uTok.includes('ADVANCED METABOLIC')) {
              expanded.push(...ampCodes);
            } else if (uTok === 'CVP' || uTok.includes('COMPLETE VITAMINS')) {
              expanded.push(...cvpCodes);
            } else if (uTok === 'LIPID') {
              expanded.push(...lipidCodes);
            } else if (uTok === 'LFT') {
              expanded.push(...lftCodes);
            } else if (uTok === 'KFT') {
              expanded.push(...kftCodes);
            } else if (uTok === 'IP' || uTok === 'IDP') {
              expanded.push('IRON', 'TIBC');
            } else if (uTok === 'PC') {
              expanded.push('AMYL', 'LASE');
            } else if (uTok === 'TTP') {
              expanded.push('TT3', 'TT4', 'UTSH');
            } else if (uTok === 'VP') {
              expanded.push('VITB', 'VITDC');
            } else if (uTok === 'TSH' || uTok === 'UTSH') {
              expanded.push('UTSH');
            } else if (uTok === 'HBA' || uTok === 'A1C') {
              expanded.push('A1C');
            } else if (uTok === 'HEMO' || uTok === 'CBC') {
              expanded.push('CBC');
            } else if (uTok === 'VB12' || uTok === 'VITB') {
              expanded.push('VITB');
            } else if (uTok === 'VITDT' || uTok === 'VITDC') {
              expanded.push('VITDC');
            } else if (uTok === 'HSCRP') {
              expanded.push('HSCPRP');
            } else if (uTok === 'CRP') {
              expanded.push('CRP');
            } else if (uTok === 'T3') {
              expanded.push('TT3');
            } else if (uTok === 'T4') {
              expanded.push('TT4');
            } else {
              expanded.push(uTok);
            }
          }
          const unique = [];
          const seen = new Set();
          for (const c of expanded) {
            if (!seen.has(c)) {
              seen.add(c);
              unique.push(c);
            }
          }
          return unique;
        }

        for (let r = 1; r < profRows.length; r++) {
          const row = profRows[r];
          if (!row || row[0] === undefined || row[0] === null || row[0] === '') continue;
          const sno = Number(row[0]);
          const rawCode = String(row[1] || '').trim();
          const profName = String(row[2] || '').trim();
          const sampleType = String(row[3] || 'SERUM').trim();
          const contents = String(row[4] || '').trim();
          const b2b = row[5] !== undefined && row[5] !== null ? Math.round(Number(row[5])) : 0;
          const b2c = row[6] !== undefined && row[6] !== null ? Math.round(Number(row[6])) : 0;
          const catRaw = String(row[7] || 'LPL').trim().toUpperCase();
          const isCrl = catRaw === 'CRL';
          const cra = Math.round(b2c - b2b);

          // Requirement 3: Keep exact name given in today's Excel, not proper case
          // Requirement 2: Add * in all CRL tests and profile
          let name = profName;
          if (isCrl && !name.endsWith('*')) {
            name = name + '*';
          }

          const pId = (isCrl ? 'crl-' : '') + String(rawCode || profName).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          let resolvedCodes = expandContentsTokens(contents);

          const uCode = rawCode.toUpperCase();
          let calculatedParams = [];
          if (uCode === 'E22') {
            resolvedCodes = allTests.filter(t => t.code.startsWith('BTE')).map(t => t.code);
          } else if (uCode === 'VBC') {
            resolvedCodes = ["VITB1", "VITB2", "VITB3", "VITB5", "VITB6", "VITB7", "VITB9", "VITB"];
          } else if (uCode === 'VDP') {
            resolvedCodes = ["VITDC", "VITD3"];
            calculatedParams = ["Vitamin D2 (Ergocalciferol)"];
          } else if (uCode === 'FSV') {
            resolvedCodes = ["VITA", "VITDC", "VITD3", "VITE", "VITK"];
            calculatedParams = ["Vitamin D2 (Ergocalciferol)"];
          } else if (uCode === 'CVP') {
            resolvedCodes = ["VITA", "VITDC", "VITD3", "VITE", "VITK", "VITB1", "VITB2", "VITB3", "VITB5", "VITB6", "VITB7", "VITB9", "VITB"];
            calculatedParams = ["Vitamin D2 (Ergocalciferol)"];
          } else if (uCode === 'ATP' && isCrl) {
            resolvedCodes = ["TT3", "TT4", "UTSH", "FT3", "FT4", "AMA"];
          } else if (uCode === 'QM') {
            resolvedCodes = ["BHCG", "AFP", "E3", "INHIB"];
          }

          packages.push({
            id: pId,
            code: rawCode,
            displayCode: rawCode,
            name,
            rawName: profName,
            description: `${profName} panel processed at ${isCrl ? 'Central Reference Laboratory' : 'Local Processing Laboratory'}.`,
            categoryId: isCrl ? "special-chemistry" : "general-biochemistry",
            processedAt: isCrl ? "CRL" : "LPL",
            category: isCrl ? "CRL" : "LPL",
            sample: sampleType,
            cprt: 0,
            pricing: {
              b2b,
              b2c,
              margin: cra,
              b2b_usd: AVM.convertInrToUsd ? AVM.convertInrToUsd(b2b) : Math.round((Math.round(b2b / 10) * 10) / 80 * 100) / 100,
              b2c_usd: AVM.convertInrToUsd ? AVM.convertInrToUsd(b2c) : Math.round((Math.round(b2c / 10) * 10) / 80 * 100) / 100,
              margin_usd: Math.round(((AVM.convertInrToUsd ? AVM.convertInrToUsd(b2c) : Math.round((Math.round(b2c / 10) * 10) / 80 * 100) / 100) - (AVM.convertInrToUsd ? AVM.convertInrToUsd(b2b) : Math.round((Math.round(b2b / 10) * 10) / 80 * 100) / 100)) * 100) / 100,
            },
            b2b,
            b2c,
            cra,
            b2b_usd: AVM.convertInrToUsd ? AVM.convertInrToUsd(b2b) : Math.round((Math.round(b2b / 10) * 10) / 80 * 100) / 100,
            b2c_usd: AVM.convertInrToUsd ? AVM.convertInrToUsd(b2c) : Math.round((Math.round(b2c / 10) * 10) / 80 * 100) / 100,
            cra_usd: Math.round(((AVM.convertInrToUsd ? AVM.convertInrToUsd(b2c) : Math.round((Math.round(b2c / 10) * 10) / 80 * 100) / 100) - (AVM.convertInrToUsd ? AVM.convertInrToUsd(b2b) : Math.round((Math.round(b2b / 10) * 10) / 80 * 100) / 100)) * 100) / 100,
            codes: resolvedCodes,
            calculatedParams: calculatedParams.length > 0 ? calculatedParams : undefined,
            contentsText: contents,
            active: true
          });
        }
      }

      return { tests: allTests, packages };
    }

    // 1. LPL TESTS
    const lplSheet = wb.Sheets['LPL TESTS'];
    const lplRows = window.XLSX.utils.sheet_to_json(lplSheet, { header: 1 });
    const lplTests = [];
    for (let r = 1; r < lplRows.length; r++) {
      const row = lplRows[r];
      if (!row || row[0] === undefined || row[0] === null || row[0] === '') continue;
      const sr = Number(row[0]);
      const code = String(row[1] || '').trim();
      const desc = String(row[2] || '').trim();
      const techRaw = String(row[3] || 'PHOTOMETRY').trim().toUpperCase();
      const sampleRaw = String(row[4] || 'SERUM').trim().toUpperCase();
      const cprt = row[5] !== undefined && row[5] !== null ? Number(Number(row[5]).toFixed(2)) : 0;
      const b2b = row[6] !== undefined && row[6] !== null ? Math.round(Number(row[6])) : 0;
      const b2c = row[7] !== undefined && row[7] !== null ? Math.round(Number(row[7])) : 0;
      const analyzer = row[8] ? String(row[8]).trim() : null;
      const cra = Math.round(b2c - b2b);

      let fasting = null;
      const dLower = desc.toLowerCase();
      if (dLower.includes('fasting') || code.toUpperCase() === 'FBS') {
        fasting = true;
      } else if (dLower.includes('postprandial') || dLower.includes('ppbs') || dLower.includes('random')) {
        fasting = false;
      }

      let name = formatTitle(desc);
      const uCode = code.toUpperCase();
      if (uCode === 'VITB') name = "Vitamin B12";
      else if (uCode === 'VITDC') name = "25-OH Vitamin D Total";
      else if (uCode === 'TROP') name = "Troponin";
      else if (uCode === 'UTSH') name = "Thyroid-Stimulating Hormone (TSH)";
      else if (uCode === 'TT3') name = "Total Triiodothyronine (T3)";
      else if (uCode === 'TT4') name = "Total Thyroxine (T4)";
      else if (uCode === 'FT3') name = "Free Triiodothyronine (FT3)";
      else if (uCode === 'FT4') name = "Free Thyroxine (FT4)";

      const aliases = [name, desc, code];

      lplTests.push({
        sr,
        code,
        name,
        aliases,
        tech: getTechObj(techRaw).label,
        techId: getTechObj(techRaw).id,
        sampleId: sampleMap[sampleRaw] || 'serum',
        b2b,
        b2c,
        cprt,
        cra,
        categoryId: getLplCategory(code, desc),
        departmentId: 'biochemistry',
        displayOrder: sr,
        fastingRequired: fasting,
        homeCollection: true,
        reportType: "Digital",
        container: null,
        sampleVolume: null,
        tat: null,
        analyzer,
        processedAt: "LPL",
        active: true
      });
    }

    // 2. CRL TESTS
    const crlSheet = wb.Sheets['CRL TESTS'];
    const crlRows = window.XLSX.utils.sheet_to_json(crlSheet, { header: 1 });
    const crlTests = [];
    for (let r = 1; r < crlRows.length; r++) {
      const row = crlRows[r];
      if (!row || row[0] === undefined || row[0] === null || row[0] === '') continue;
      const sr = Number(row[0]);
      const rawCode = String(row[1] || '').trim();
      const desc = String(row[2] || '').trim();
      const techRaw = String(row[3] || 'C.L.I.A').trim().toUpperCase();
      const sampleRaw = String(row[4] || 'SERUM').trim().toUpperCase();
      const fastingRaw = String(row[5] || 'Non-Fasting').trim();
      const cprt = row[6] !== undefined && row[6] !== null ? Number(Number(row[6]).toFixed(2)) : 0;
      const b2b = row[7] !== undefined && row[7] !== null ? Math.round(Number(row[7])) : 0;
      const b2c = row[8] !== undefined && row[8] !== null ? Math.round(Number(row[8])) : 0;
      const analyzer = row[9] ? String(row[9]).trim() : null;
      const cra = Math.round(b2c - b2b);

      let code = rawCode;
      let displayCode = rawCode;
      if (code.toUpperCase() === 'CA199') {
        code = 'CA199_CRL';
        displayCode = 'CA199';
      }

      const fLower = fastingRaw.toLowerCase();
      const fasting = fLower.includes('fasting') && !fLower.includes('non');
      const [catId, deptId] = getCrlCategory(rawCode, desc);

      let cleanName = formatTitle(desc);
      if (rawCode.toUpperCase().startsWith('BTE')) {
        cleanName = desc.charAt(0).toUpperCase() + desc.slice(1).toLowerCase();
      }

      const aliases = [cleanName, desc, rawCode];
      if (displayCode !== code) aliases.push(code);

      crlTests.push({
        sr: lplTests.length + crlTests.length + 1,
        code,
        displayCode,
        name: cleanName,
        aliases,
        tech: getTechObj(techRaw).label,
        techId: getTechObj(techRaw).id,
        sampleId: sampleMap[sampleRaw] || 'serum',
        b2b,
        b2c,
        cprt,
        cra,
        categoryId: catId,
        departmentId: deptId,
        displayOrder: lplTests.length + crlTests.length + 1,
        fastingRequired: fasting,
        homeCollection: true,
        reportType: "Digital",
        container: null,
        sampleVolume: null,
        tat: null,
        analyzer,
        processedAt: "CRL",
        active: true
      });
    }

    const allTests = [...lplTests, ...crlTests];
    const allByCode = {};
    allTests.forEach(t => {
      allByCode[t.code.toUpperCase()] = t;
      if (t.displayCode) allByCode[t.displayCode.toUpperCase()] = t;
    });

    const testNameMap = {};
    allTests.forEach(t => {
      testNameMap[t.name.toLowerCase()] = t.code;
      testNameMap[t.code.toLowerCase()] = t.code;
      (t.aliases || []).forEach(a => {
        testNameMap[a.toLowerCase()] = t.code;
      });
    });

    const nameAliases = {
      'total cholesterol': 'CHOL',
      'triglycerides': 'TRIG',
      'hdl cholesterol - direct': 'HCHO',
      'ldl cholesterol - direct': 'LDL',
      'protein - total': 'PROT',
      'albumin - serum': 'SALB',
      'alkaline phosphatase': 'ALKP',
      'bilirubin - direct': 'BILD',
      'bilirubin - total': 'BILT',
      'alanine transaminase': 'SGPT',
      'aspartate aminotransferase': 'SGOT',
      'gamma glutamyl transferase': 'GGT',
      'uric acid': 'URIC',
      'serum creatinine': 'SCRE',
      'calcium': 'CALC',
      'urea': 'UREA',
      'blood urea nitrogen': 'BUN',
      'iron': 'IRON',
      'total iron binding capacity': 'TIBC',
      'ferritin': 'FERR',
      'hba1c': 'A1C',
      'hemogram - 6 part': 'CBC',
      'lipase': 'LASE',
      'amylase': 'AMYL',
      '25-oh vitamin d total': 'VITDC',
      'vitamin b12': 'VITB',
      'folic acid': 'FOLI',
      'serum zinc': 'SEZN',
      'serum copper': 'SECU',
      'apolipoprotein - a1': 'APOA',
      'apolipoprotein - b': 'APOB',
      'lipoprotein': 'LPA',
      'high-sensitivity c-reactive protein': 'HSCPRP',
      'homocysteine': 'HOMO',
      'blood ketone': 'BKETO',
      'fructosamine': 'FRUCT',
      'rheumatoid factor': 'RFAC',
      'total t3': 'TT3',
      'total t4': 'TT4',
      'thyroid-stimulating hormone': 'UTSH',
      'free t3': 'FT3',
      'free t4': 'FT4',
      'magnesium': 'MG',
      'phosphorous': 'PHOS',
      'follicle-stimulating hormone': 'FSH',
      'luteinizing hormone': 'LH',
      'anti-müllerian hormone': 'AMH',
      'anti-mullerian hormone': 'AMH',
      'prolactin': 'PRL',
      'vb12': 'VITB',
      'vitdt': 'VITDC',
      't3': 'TT3',
      't4': 'TT4',
      'tsh': 'UTSH',
      'hba': 'A1C',
      'hemo': 'CBC',
      'lipid': 'CHOL',
      'inhibin a': 'INHIB',
      'standard bio profile': 'BMP',
    };

    function resolveTestOrCalc(rawName) {
      const clean = String(rawName || '').trim().replace(/\.$/, '');
      const lower = clean.toLowerCase();
      if (nameAliases[lower]) return { type: 'code', code: nameAliases[lower], name: clean };
      if (testNameMap[lower]) return { type: 'code', code: testNameMap[lower], name: clean };
      if (allByCode[clean.toUpperCase()]) return { type: 'code', code: allByCode[clean.toUpperCase()].code, name: clean };
      return { type: 'calc', code: null, name: clean };
    }

    function resolveCode(tok) {
      const res = resolveTestOrCalc(tok);
      return res.type === 'code' ? res.code : String(tok || '').trim().toUpperCase();
    }

    function tokenize(str) {
      if (!str) return [];
      return String(str)
        .split(/[\+,\-]+|\s+(?:and|with|Profile|PROFILE)\s+/i)
        .map(t => t.trim())
        .filter(Boolean);
    }

    // 3. PROFILES
    const packages = [];

    // A. LPL PROFILE
    const lplP = window.XLSX.utils.sheet_to_json(wb.Sheets['LPL PROFILE'], { header: 1 });
    for (let r = 1; r < lplP.length; r++) {
      const row = lplP[r];
      if (!row || !row[1] || (row[4] === undefined && row[6] === undefined)) continue;

      let name = String(row[1]).trim();
      const nLower = name.toLowerCase();
      // Skip generic 'thyroid profile' if present, but allow 'Total Thyroid Profile'
      if (nLower === 'thyroid profile') {
        continue;
      }
      if (nLower.includes('total thyoid') || nLower.includes('total thyroid')) {
        name = 'Total Thyroid Profile';
      }
      let contents = String(row[2] || '').trim();
      let numTests = null;
      let cprt = 0;
      let b2b = 0;
      let b2c = 0;

      if (row.length >= 8 && typeof row[6] === 'number') {
        numTests = row[3] !== undefined ? Number(row[3]) : null;
        cprt = row[5] !== undefined ? Number(Number(row[5]).toFixed(2)) : 0;
        b2b = Math.round(Number(row[6]));
        b2c = Math.round(Number(row[7]));
      } else {
        numTests = (row[3] !== undefined && typeof row[3] === 'number' && row[3] > 0 && row[4] > 10) ? Number(row[3]) : null;
        cprt = row[3] !== undefined ? Number(Number(row[3]).toFixed(2)) : 0;
        b2b = Math.round(Number(row[4]));
        b2c = Math.round(Number(row[5]));
      }

      const cra = Math.round(b2c - b2b);

      const pId = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const groups = [];
      const resolvedCodes = [];
      const calculatedParams = [];

      if (contents.includes(';')) {
        const rawGroups = contents.split(';').map(g => g.trim()).filter(Boolean);
        for (const gStr of rawGroups) {
          let label = gStr;
          let itemsStr = gStr;
          if (gStr.includes(':')) {
            const parts = gStr.split(':');
            label = parts[0].trim();
            itemsStr = parts.slice(1).join(':').trim();
          }
          const items = itemsStr.split(',').map(it => it.trim()).filter(Boolean);
          const grpCodes = [];
          const grpCalc = [];
          for (const it of items) {
            const res = resolveTestOrCalc(it);
            if (res.type === 'code') {
              grpCodes.push(res.code);
              if (!resolvedCodes.includes(res.code)) resolvedCodes.push(res.code);
            } else {
              grpCalc.push(res.name);
              if (!calculatedParams.includes(res.name)) calculatedParams.push(res.name);
            }
          }
          groups.push({
            label,
            codes: grpCodes,
            calculatedParams: grpCalc
          });
        }
      } else if (contents.includes(',')) {
        const items = contents.split(',').map(it => it.trim()).filter(Boolean);
        for (const it of items) {
          const res = resolveTestOrCalc(it);
          if (res.type === 'code') {
            if (!resolvedCodes.includes(res.code)) resolvedCodes.push(res.code);
          } else {
            if (!calculatedParams.includes(res.name)) calculatedParams.push(res.name);
          }
        }
      } else {
        tokenize(contents).forEach(tok => {
          const res = resolveTestOrCalc(tok);
          if (res.type === 'code') {
            if (!resolvedCodes.includes(res.code)) resolvedCodes.push(res.code);
          } else {
            if (!calculatedParams.includes(res.name)) calculatedParams.push(res.name);
          }
        });
      }

      if (nLower.includes('advance thyroid') && resolvedCodes.length === 0) {
        resolvedCodes.push("TT3", "TT4", "UTSH", "FT3", "FT4");
      } else if ((nLower.includes('total thyoid') || nLower.includes('total thyroid')) && resolvedCodes.length === 0) {
        resolvedCodes.push("TT3", "TT4", "UTSH");
      } else if (nLower.includes('vitamin profile') && resolvedCodes.length === 0) {
        resolvedCodes.push("VITDC", "VITB");
      }

      packages.push({
        id: pId,
        name: cleanProfileTitle(name),
        rawName: name,
        description: `Comprehensive ${name} panel processed at Local Processing Laboratory.`,
        categoryId: "general-biochemistry",
        processedAt: "LPL",
        category: "LPL",
        cprt,
        pricing: { b2b, b2c, margin: cra },
        b2b,
        b2c,
        cra,
        codes: resolvedCodes,
        groups: groups.length > 0 ? groups : undefined,
        calculatedParams: calculatedParams.length > 0 ? calculatedParams : undefined,
        testCount: numTests,
        contentsText: contents,
        active: true
      });
    }

    // B. CRL PROFILE
    const crlP = window.XLSX.utils.sheet_to_json(wb.Sheets['CRL PROFILE'], { header: 1 });
    for (let r = 1; r < crlP.length; r++) {
      const row = crlP[r];
      if (!row || !row[2] || row[6] === undefined) continue;
      const code = row[1] ? String(row[1]).trim() : null;
      const name = String(row[2]).trim();
      const sample = row[3] ? String(row[3]).trim() : 'SERUM';
      const cprt = row[5] !== undefined ? Number(Number(row[5]).toFixed(2)) : 0;
      const b2b = Math.round(Number(row[6]));
      const b2c = Math.round(Number(row[7]));
      const cra = Math.round(b2c - b2b);
      const contents = row[14] ? String(row[14]).trim() : '';

      const pId = `crl-${String(code || name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
      let resolvedCodes = tokenize(contents).map(resolveCode).filter(c => allByCode[c.toUpperCase()]);
      let calculatedParams = [];

      const uCode = (code || '').toUpperCase();
      if (uCode === 'E22') {
        resolvedCodes = crlTests.filter(t => t.code.startsWith('BTE')).map(t => t.code);
      } else if (uCode === 'VBC') {
        resolvedCodes = ["VITB1", "VITB2", "VITB3", "VITB5", "VITB6", "VITB7", "VITB9", "VITB"];
      } else if (uCode === 'VDP') {
        resolvedCodes = ["VITDC", "VITD3"];
        calculatedParams = ["Vitamin D2 (Ergocalciferol)"];
      } else if (uCode === 'FSV') {
        resolvedCodes = ["VITA", "VITDC", "VITD3", "VITE", "VITK"];
        calculatedParams = ["Vitamin D2 (Ergocalciferol)"];
      } else if (uCode === 'CVP') {
        resolvedCodes = ["VITA", "VITDC", "VITD3", "VITE", "VITK", "VITB1", "VITB2", "VITB3", "VITB5", "VITB6", "VITB7", "VITB9", "VITB"];
        calculatedParams = ["Vitamin D2 (Ergocalciferol)"];
      } else if (uCode === 'ATP') {
        resolvedCodes = ["TT3", "TT4", "UTSH", "FT3", "FT4", "AMA"];
      } else if (uCode === 'QM') {
        resolvedCodes = ["BHCG", "AFP", "E3", "INHIB"];
      }

      let cleanN = cleanProfileTitle(name);
      const nLower = name.toLowerCase();
      if (nLower.includes('8 to 13 weeks')) {
        cleanN = "Double Marker Profile (8 to 13 Weeks)";
      } else if (nLower.includes('14 to 22 weeks') && nLower.includes('triple')) {
        cleanN = "Triple Marker Profile (14 to 22 Weeks)";
      } else if (nLower.includes('14 to 22 weeks') && nLower.includes('quad')) {
        cleanN = "Quadruple Marker Profile (14 to 22 Weeks)";
      }

      packages.push({
        id: pId,
        code,
        name: cleanN,
        rawName: name,
        description: `${name} panel processed at Central Reference Laboratory.`,
        categoryId: "special-chemistry",
        processedAt: "CRL",
        category: "CRL",
        sample,
        cprt,
        pricing: { b2b, b2c, margin: cra },
        b2b,
        b2c,
        cra,
        codes: resolvedCodes,
        calculatedParams,
        contentsText: contents,
        active: true
      });
    }

    // C. SPECIALITY PROFILE
    if (wb.Sheets['SPECIALITY PROFILE']) {
      const spP = window.XLSX.utils.sheet_to_json(wb.Sheets['SPECIALITY PROFILE'], { header: 1 });
      const bmpCodes = ['ALKP', 'BILT', 'BILD', 'GGT', 'SGOT', 'SGPT', 'PROT', 'SALB', 'BUN', 'CALC', 'URIC', 'SCRE', 'UREA', 'IRON', 'TIBC', 'UTSH', 'A1c', 'CBC'];
      const smpCodes = [...bmpCodes, 'SOD', 'POT', 'CHL', 'AMYL', 'LASE', 'SEZN', 'SECU', 'MG', 'PHOS', 'LDH', 'BKETO', 'FRUCT', 'TT3', 'TT4', 'FT3', 'FT4', 'AMA'];
      const ampCodes = [...smpCodes, 'APOA', 'APOB', 'LPA', 'CRP', 'HOMO', 'CPK'];
      const cvpCodes = ['VITA', 'VITDC', 'VITD3', 'VITE', 'VITK', 'VITB1', 'VITB2', 'VITB3', 'VITB5', 'VITB6', 'VITB7', 'VITB9', 'VITB'];
      // HCHO, not HDL: the test sheet's code for HDL Cholesterol - Direct is HCHO, and the
      // LIPID token expands into this list, so the literal 'HDL' resolved to nothing and the
      // three Diabetic profiles quietly lost that test.
      const lipidCodes = ['CHOL', 'TRIG', 'HCHO', 'LDL'];

      const aliasMap = {
        'TSH': 'UTSH',
        'HBA': 'A1c',
        'HEMO': 'CBC',
        'HSCRP': 'CRP',
        'T3': 'TT3',
        'T4': 'TT4',
        'E22': 'E2',
        // Guards a bare HDL written straight into a Contents cell - same test as HCHO.
        'HDL': 'HCHO',
        'LIPID': lipidCodes
      };

      for (let r = 1; r < spP.length; r++) {
        const row = spP[r];
        if (!row || !row[1]) continue;
        const name = String(row[1]).trim();
        if (name.toLowerCase() === 'profile' || name.toLowerCase() === 'srno') continue;

        const contents = String(row[2] || '').trim();
        const cprt = row[3] !== undefined ? Number(Number(row[3]).toFixed(2)) : 0;
        let rawB2b = row[4] !== undefined && typeof row[4] === 'number' ? Math.round(row[4]) : Math.round(cprt * 3);
        let roundB2b = row[5] !== undefined && typeof row[5] === 'number' ? Math.round(row[5]) : Math.ceil(rawB2b / 100) * 100;
        let rawB2c = row[6] !== undefined && typeof row[6] === 'number' ? Math.round(row[6]) : Math.round(cprt * 4);
        let roundB2c = row[7] !== undefined && typeof row[7] === 'number' ? Math.round(row[7]) : Math.ceil(rawB2c / 100) * 100;
        const cra = Math.round(roundB2c - roundB2b);

        const pId = `sp-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
        const rawTokens = contents.replace(/;/g, ',').split(',').map(t => t.trim()).filter(Boolean);
        const resolvedList = [];
        const calcParams = [];

        rawTokens.forEach(tok => {
          const uTok = tok.toUpperCase();
          if (uTok === 'BMP') {
            bmpCodes.forEach(c => { if (!resolvedList.includes(c)) resolvedList.push(c); });
            const bmpCalcs = ["Indirect Bilirubin", "Serum Globulin", "A:G Ratio", "BUN / Creatinine Ratio", "Transferrin Saturation (%)", "eGFR"];
            bmpCalcs.forEach(cp => { if (!calcParams.includes(cp)) calcParams.push(cp); });
          } else if (uTok === 'SMP' || uTok === 'STANDARD BIO PROFILE') {
            smpCodes.forEach(c => { if (!resolvedList.includes(c)) resolvedList.push(c); });
            const smpCalcs = ["Indirect Bilirubin", "Serum Globulin", "A:G Ratio", "BUN / Creatinine Ratio", "Transferrin Saturation (%)", "eGFR"];
            smpCalcs.forEach(cp => { if (!calcParams.includes(cp)) calcParams.push(cp); });
          } else if (uTok === 'AMP') {
            ampCodes.forEach(c => { if (!resolvedList.includes(c)) resolvedList.push(c); });
            const ampCalcs = ["Indirect Bilirubin", "Serum Globulin", "A:G Ratio", "BUN / Creatinine Ratio", "Transferrin Saturation (%)", "eGFR"];
            ampCalcs.forEach(cp => { if (!calcParams.includes(cp)) calcParams.push(cp); });
          } else if (uTok === 'CVP') {
            cvpCodes.forEach(c => { if (!resolvedList.includes(c)) resolvedList.push(c); });
            if (!calcParams.includes("Vitamin D2 (Ergocalciferol)")) calcParams.push("Vitamin D2 (Ergocalciferol)");
          } else if (aliasMap[uTok]) {
            const mapped = aliasMap[uTok];
            if (Array.isArray(mapped)) {
              mapped.forEach(c => { if (!resolvedList.includes(c)) resolvedList.push(c); });
            } else {
              if (!resolvedList.includes(mapped)) resolvedList.push(mapped);
            }
          } else {
            const resolved = resolveCode(uTok);
            if (allByCode[resolved.toUpperCase()]) {
              if (!resolvedList.includes(resolved)) resolvedList.push(resolved);
            }
          }
        });

        const cleanN = cleanProfileTitle(name);

        packages.push({
          id: pId,
          name: cleanN,
          rawName: name,
          description: `Speciality Diagnostic Panel: ${cleanN} processed at Central Reference Laboratory.`,
          categoryId: "special-chemistry",
          processedAt: "CRL",
          category: "Speciality",
          cprt,
          pricing: { b2b: roundB2b, b2c: roundB2c, margin: cra },
          b2b: roundB2b,
          b2c: roundB2c,
          rawPricing: { b2b: rawB2b, b2c: rawB2c },
          cra,
          codes: resolvedList,
          calculatedParams: calcParams,
          contentsText: contents,
          active: true
        });
      }
    }

    return { tests: allTests, packages };
  }

  function parseLctWorkbook(wb, startSr = 0) {
    // Detect dedicated divided sheets ('LCT Tests' and 'LCT Profile') first
    const testsSheetName = wb.SheetNames.find(n => /^lct\s*tests?$/i.test(String(n || '').trim()));
    const profilesSheetName = wb.SheetNames.find(n => /^lct\s*profiles?$/i.test(String(n || '').trim()));
    const hasDividedSheets = Boolean(testsSheetName || profilesSheetName);

    // Fallback single-sheet selection when dedicated divided sheets are not present
    const legacySheetName = !hasDividedSheets ? (
      (wb.Sheets['LCT'] ? 'LCT' : null)
      || wb.SheetNames.find(n => /^lct$/i.test(String(n || '').trim()))
      || wb.SheetNames.find(n => /lct-1|lct\s*1/i.test(n))
      || (wb.Sheets['LCT-1'] ? 'LCT-1' : null)
      || wb.SheetNames.find(n => /revised|selected/i.test(n))
      || wb.SheetNames[0]
    ) : null;

    if (!hasDividedSheets && (!legacySheetName || !wb.Sheets[legacySheetName])) {
      return { tests: [], packages: [] };
    }

    function parseCellLink(sheet, r, c, val) {
      if (!val && val !== 0) return null;
      if (typeof val === 'object') {
        if (val.text || val.hyperlink || val.url || val.href) {
          let u = val.hyperlink || val.url || val.href || null;
          let t = String(val.text || val.hyperlink || val.url || val.href || '').trim();
          if (u) u = u.replace(/&amp;/g, '&');
          return { text: t || u, url: u, href: u };
        }
      }
      let str = String(val).trim();
      let url = null;
      if (sheet && window.XLSX && window.XLSX.utils && c >= 0) {
        try {
          const cellRef = window.XLSX.utils.encode_cell({ r, c });
          const cell = sheet[cellRef];
          if (cell) {
            if (cell.l && cell.l.Target) {
              url = cell.l.Target;
            }
            if (cell.w || cell.v) {
              const textVal = String(cell.w || cell.v).trim();
              if (textVal) str = textVal;
            }
          }
        } catch (e) { }
      }
      if (!url) {
        if (str.startsWith('http://') || str.startsWith('https://')) {
          url = str;
        } else if (str.startsWith('drive.google.com') || str.includes('drive.google.com')) {
          const match = str.match(/https?:\/\/[^\s]+|drive\.google\.com\/[^\s]+/i);
          if (match) {
            url = match[0].startsWith('http') ? match[0] : ('https://' + match[0]);
          }
        }
      }
      if (url) {
        url = url.replace(/&amp;/g, '&');
      }
      if (!url && !str) return null;
      return { text: str || url, url: url || null, href: url || null };
    }

    function formatScheduleTime(val) {
      if (val === null || val === undefined || val === '') return null;
      if (typeof val === 'number' && !isNaN(val)) {
        let frac = val % 1;
        if (frac < 0) frac += 1;
        let totalMins = Math.round(frac * 24 * 60);
        if (totalMins >= 1440) totalMins = 0;
        let hrs = Math.floor(totalMins / 60);
        let mins = totalMins % 60;
        const ampm = hrs >= 12 ? 'PM' : 'AM';
        hrs = hrs % 12 || 12;
        const minsStr = mins < 10 ? '0' + mins : String(mins);
        return `${hrs}:${minsStr} ${ampm}`;
      }
      if (val instanceof Date && !isNaN(val.getTime())) {
        let hrs = val.getUTCHours();
        let mins = val.getUTCMinutes();
        const ampm = hrs >= 12 ? 'PM' : 'AM';
        hrs = hrs % 12 || 12;
        const minsStr = mins < 10 ? '0' + mins : String(mins);
        return `${hrs}:${minsStr} ${ampm}`;
      }
      const str = String(val).trim();
      if (!str || /^(na|n\/a|-)$/i.test(str)) return null;
      if (/^\d*\.?\d+$/.test(str)) {
        const num = Number(str);
        if (!isNaN(num) && num >= 0 && num < 100) {
          let frac = num % 1;
          let totalMins = Math.round(frac * 24 * 60);
          if (totalMins >= 1440) totalMins = 0;
          let hrs = Math.floor(totalMins / 60);
          let mins = totalMins % 60;
          const ampm = hrs >= 12 ? 'PM' : 'AM';
          hrs = hrs % 12 || 12;
          const minsStr = mins < 10 ? '0' + mins : String(mins);
          return `${hrs}:${minsStr} ${ampm}`;
        }
      }
      if (str.includes('T')) {
        const d = new Date(str);
        if (!isNaN(d.getTime())) {
          let hrs = d.getUTCHours();
          let mins = d.getUTCMinutes();
          const ampm = hrs >= 12 ? 'PM' : 'AM';
          hrs = hrs % 12 || 12;
          const minsStr = mins < 10 ? '0' + mins : String(mins);
          return `${hrs}:${minsStr} ${ampm}`;
        }
      }
      return str.replace(/\s*:\s*/g, ':');
    }

    function splitOutsideParens(str, delimiterTest) {
      const result = [];
      let current = '';
      let depth = 0;
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        if (ch === '(' || ch === '[') depth++;
        else if ((ch === ')' || ch === ']') && depth > 0) depth--;

        if (depth === 0 && delimiterTest(ch, str, i)) {
          if (current.trim()) result.push(current.trim());
          current = '';
        } else {
          current += ch;
        }
      }
      if (current.trim()) result.push(current.trim());
      return result;
    }

    function cleanParam(p) {
      if (!p) return '';
      let s = String(p).trim()
        .replace(/^[\d]+\s*[\.\)]\s*/, '')
        .replace(/^[\-\u2022\*]+\s*/, '')
        .trim();
      if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
        s = s.slice(1, -1).trim();
      }
      return s;
    }

    function extractProfileParams(paramName, pkgInfo, desc) {
      const normLines = (txt) => String(txt || '').replace(/\r\n/g, '\n').replace(/\n+\s*(by\s+)/gi, ' $1');
      const pInfo = normLines(pkgInfo).trim();
      const pName = normLines(paramName).trim();

      const splitTokens = (raw) => {
        if (!raw) return [];
        let body = raw;
        const colonIdx = body.lastIndexOf(':');
        if (colonIdx > 0 && colonIdx < 85 && /detection|quantification|includes|panel|genes|parameters|targets|virus/i.test(body.slice(0, colonIdx))) {
          const after = body.slice(colonIdx + 1).trim();
          if (after.length > 2) body = after;
        }
        // Normalize ' and ' outside parens into comma when separating items
        const rawParts = splitOutsideParens(body, (ch, s, idx) => {
          if (ch === '\n' || ch === ',' || ch === ';' || ch === '+') return true;
          if (ch === '&') {
            const beforeWord = s.slice(0, idx).match(/[A-Za-z0-9]+$/);
            const afterWord = s.slice(idx + 1).match(/^[A-Za-z0-9]+/);
            if (beforeWord && afterWord && beforeWord[0].length <= 2 && afterWord[0].length <= 2 && s[idx - 1] !== ' ' && s[idx + 1] !== ' ') {
              return false;
            }
            return true;
          }
          return false;
        });

        const expanded = [];
        for (const part of rawParts) {
          if (/\s+and\s+/i.test(part) && part.length < 80 && !/\b(sensitivity|specificity|deletion\s+and\s+duplication|detection\s+and\s+quantification)\b/i.test(part)) {
            const sub = splitOutsideParens(part.replace(/\s+and\s+/gi, ','), (c) => c === ',');
            expanded.push(...sub);
          } else {
            expanded.push(part);
          }
        }

        const cleaned = expanded.map(cleanParam).filter(p => p.length > 0 && !/^\d+$/.test(p));
        const merged = [];
        for (const tok of cleaned) {
          if (/^(by\s+|with\s+reflex)/i.test(tok) && merged.length > 0) {
            merged[merged.length - 1] += ' ' + tok;
          } else if (/^(cervical\/vaginal\s+(swab|smear)\.?|endocervical\s+swab\.?)$/i.test(tok) && merged.length > 0) {
            merged[merged.length - 1] += ` (${tok.replace(/\.$/, '')})`;
          } else {
            merged.push(tok);
          }
        }
        return merged;
      };

      if (pInfo && !/^(individual\s*test|na|n\/a|ms\/ms|-)$/i.test(pInfo)) {
        const parts = splitTokens(pInfo);
        if (parts.length > 1) return parts;
      }
      if (pName) {
        const parts = splitTokens(pName);
        if (parts.length > 1) return parts;
      }
      if (desc) {
        const parts = splitTokens(desc);
        if (parts.length > 1) return parts;
      }

      // Check parenthesized list e.g. "(HBA1 & HBA2)", "(PMP22, COX10, TEKT3)", "(A,B,DRB1)"
      const parenSource = pName || desc || '';
      const parenMatches = [...parenSource.matchAll(/\(([^()]+)\)/g)];
      for (const m of parenMatches) {
        const inner = m[1].trim();
        if (/[,+&]|(\s+and\s+)/i.test(inner) && !/^bs\s*\d+$/i.test(inner)) {
          const innerParts = splitTokens(inner);
          if (innerParts.length > 1) return innerParts;
        }
      }

      const fallback = cleanParam(pName || (pInfo && !/^(individual\s*test|na|n\/a|-)$/i.test(pInfo) ? pInfo : '') || desc);
      return fallback ? [fallback] : [desc];
    }

    // Optional cross-reference metadata from master 'LCT' sheet if available
    const metaMap = new Map();
    const metaSourceName = wb.Sheets['LCT'] ? 'LCT' : (!hasDividedSheets ? wb.SheetNames[0] : null);
    if (metaSourceName && metaSourceName !== legacySheetName && wb.Sheets[metaSourceName]) {
      const s1Sheet = wb.Sheets[metaSourceName];
      const s1Rows = window.XLSX.utils.sheet_to_json(s1Sheet, { header: 1, range: 0 });
      let s1HdrIdx = 0;
      for (let i = 0; i < Math.min(5, s1Rows.length); i++) {
        if (s1Rows[i] && s1Rows[i].some(c => /service\s*code|^code$/i.test(String(c || '').trim()))) {
          s1HdrIdx = i;
          break;
        }
      }
      const s1Headers = s1Rows[s1HdrIdx] || [];
      const s1Find = (re, ex) => {
        for (let c = 0; c < s1Headers.length; c++) {
          const t = String(s1Headers[c] || '').trim();
          if (re.test(t)) {
            if (ex && ex.test(t)) continue;
            return c;
          }
        }
        return -1;
      };
      const s1Code = s1Find(/service\s*code|^code$/i);
      const s1Param = s1Find(/parameter/i);
      const s1Tech = s1Find(/methodology|technology/i);
      const s1Sample = s1Find(/sample\s*type|specimen\s*type/i);
      const s1Container = s1Find(/container/i);
      const s1Volume = s1Find(/volume/i);
      const s1Storage = s1Find(/storage|shipping/i);
      const s1Stability = s1Find(/stability/i);
      const s1SpecimenPrep = s1Find(/specimen\s*prep/i);
      const s1PatientPrep = s1Find(/patient\s*prep/i);
      const s1Dept = s1Find(/^department$/i);
      const s1Utility = s1Find(/clinical\s*utility/i);
      const s1PkgInfo = s1Find(/package\s*info/i);
      const s1ServiceClass = s1Find(/service\s*classification/i);
      const s1Specialty = s1Find(/^specialty$/i);
      const s1SchedDays = s1Find(/schedule\s*days/i);
      const s1SchedTime = s1Find(/schedule(?!\s*days)/i);
      const s1ReportedOn = s1Find(/reported\s*on/i);
      const s1ReportTemplate = s1Find(/dummy\s*report|test\s*report/i);
      const s1ConsentReq = s1Find(/consent.*req/i);
      const s1ConsentUrl = s1Find(/consent.*(?:url|from|form)/i, /required/i);
      const s1Nabl = s1Find(/nabl/i);
      const s1Tat = s1Find(/^tat$/i);

      for (let r = s1HdrIdx + 1; r < s1Rows.length; r++) {
        const row = s1Rows[r];
        if (!row || s1Code < 0 || !row[s1Code]) continue;
        const c = String(row[s1Code]).trim();
        metaMap.set(c, {
          paramName: s1Param >= 0 && row[s1Param] ? String(row[s1Param]).trim() : null,
          methodology: s1Tech >= 0 && row[s1Tech] ? String(row[s1Tech]).trim() : null,
          sampleType: s1Sample >= 0 && row[s1Sample] ? String(row[s1Sample]).trim() : null,
          container: s1Container >= 0 && row[s1Container] ? String(row[s1Container]).trim() : null,
          volume: s1Volume >= 0 && row[s1Volume] ? String(row[s1Volume]).trim() : null,
          storageTemp: s1Storage >= 0 && row[s1Storage] ? String(row[s1Storage]).trim() : null,
          stability: s1Stability >= 0 && row[s1Stability] ? String(row[s1Stability]).trim() : null,
          specimenPrep: s1SpecimenPrep >= 0 && row[s1SpecimenPrep] ? String(row[s1SpecimenPrep]).trim() : null,
          patientPrep: s1PatientPrep >= 0 && row[s1PatientPrep] ? String(row[s1PatientPrep]).trim() : null,
          department: s1Dept >= 0 && row[s1Dept] ? String(row[s1Dept]).trim() : null,
          clinicalUtility: s1Utility >= 0 && row[s1Utility] ? String(row[s1Utility]).trim() : null,
          pkgInfo: s1PkgInfo >= 0 && row[s1PkgInfo] ? String(row[s1PkgInfo]).trim() : null,
          serviceClassification: s1ServiceClass >= 0 && row[s1ServiceClass] ? String(row[s1ServiceClass]).trim() : null,
          specialty: s1Specialty >= 0 && row[s1Specialty] ? String(row[s1Specialty]).trim() : null,
          testScheduleDays: s1SchedDays >= 0 && row[s1SchedDays] ? String(row[s1SchedDays]).trim() : null,
          testScheduleTime: s1SchedTime >= 0 ? formatScheduleTime(row[s1SchedTime]) : null,
          reportedOn: s1ReportedOn >= 0 && row[s1ReportedOn] ? String(row[s1ReportedOn]).trim() : null,
          reportTemplate: s1ReportTemplate >= 0 ? parseCellLink(s1Sheet, r, s1ReportTemplate, row[s1ReportTemplate]) : null,
          consentRequired: s1ConsentReq >= 0 && row[s1ConsentReq] ? String(row[s1ConsentReq]).trim() : null,
          consentUrl: s1ConsentUrl >= 0 ? parseCellLink(s1Sheet, r, s1ConsentUrl, row[s1ConsentUrl]) : null,
          nablSymbol: s1Nabl >= 0 && row[s1Nabl] ? String(row[s1Nabl]).trim() : null,
          tat: s1Tat >= 0 && row[s1Tat] ? String(row[s1Tat]).trim() : null,
        });
      }
    }

    const tests = [];
    const packages = [];

    function parseSheetRows(sheet, mode = 'auto') {
      if (!sheet) return;
      // Use range: 0 so row index `r` always matches physical 0-based Excel row for cell hyperlink lookups
      const rows = window.XLSX.utils.sheet_to_json(sheet, { header: 1, range: 0 });
      let headerRowIndex = 0;
      for (let i = 0; i < Math.min(5, rows.length); i++) {
        if (rows[i] && rows[i].some(c => /service\s*code|^code$/i.test(String(c || '').trim()))) {
          headerRowIndex = i;
          break;
        }
      }
      const headers = rows[headerRowIndex] || [];
      const findCol = (regex, excludeRegex = null) => {
        for (let c = 0; c < headers.length; c++) {
          const text = String(headers[c] || '').trim();
          if (regex.test(text)) {
            if (excludeRegex && excludeRegex.test(text)) continue;
            return c;
          }
        }
        return -1;
      };

      const cCode = findCol(/service\s*code|^code$/i);
      const cDesc = findCol(/service\s*name|test\s*name/i);
      const cParam = findCol(/parameter/i);
      const cTech = findCol(/methodology|technology/i);
      const cSample = findCol(/sample\s*type|specimen\s*type/i);
      const cContainer = findCol(/container/i);
      const cVolume = findCol(/volume/i);
      const cTransfer = findCol(/transfer\s*price/i);
      const cB2B = findCol(/^b2b$|frate/i);
      const cB2C = findCol(/^b2c$/i);
      const cStorage = findCol(/storage|shipping/i);
      const cStability = findCol(/stability/i);
      const cSpecimenPrep = findCol(/specimen\s*prep/i);
      const cPatientPrep = findCol(/patient\s*prep/i);
      const cDept = findCol(/^department$/i);
      const cUtility = findCol(/clinical\s*utility/i);
      const cPkgInfo = findCol(/package\s*info/i);
      const cClass = findCol(/^classification$/i);
      const cServiceClass = findCol(/service\s*classification/i);
      const cSpecialty = findCol(/^specialty$/i);
      const cSchedDays = findCol(/schedule\s*days/i);
      const cSchedTime = findCol(/schedule(?!\s*days)/i);
      const cReportedOn = findCol(/reported\s*on/i);
      const cReportTemplate = findCol(/dummy\s*report|test\s*report/i);
      const cConsentReq = findCol(/consent.*req/i);
      const cConsentUrl = findCol(/consent.*(?:url|from|form)/i, /required/i);
      const cNabl = findCol(/nabl/i);
      const cTat = findCol(/^tat$/i);

      for (let r = headerRowIndex + 1; r < rows.length; r++) {
        const row = rows[r];
        if (!row || cCode < 0 || row[cCode] === undefined || row[cCode] === null || String(row[cCode]).trim() === '') continue;

        const code = String(row[cCode] || '').trim();
        let classification = cClass >= 0 && row[cClass] ? String(row[cClass]).trim() : (cServiceClass >= 0 && row[cServiceClass] ? String(row[cServiceClass]).trim() : 'LCT');
        let serviceClassification = cServiceClass >= 0 && row[cServiceClass] ? String(row[cServiceClass]).trim() : null;
        let desc = cDesc >= 0 && row[cDesc] ? String(row[cDesc]).trim() : '';
        let paramName = cParam >= 0 && row[cParam] ? String(row[cParam]).trim() : '';
        let rawTech = cTech >= 0 && row[cTech] ? String(row[cTech]).trim() : 'Specialised';
        let sample = cSample >= 0 && row[cSample] ? String(row[cSample]).trim() : 'Serum';
        let container = cContainer >= 0 && row[cContainer] ? String(row[cContainer]).trim() : null;
        let sampleVolume = cVolume >= 0 && row[cVolume] ? String(row[cVolume]).trim() : null;
        let cprt = cTransfer >= 0 && row[cTransfer] !== undefined && row[cTransfer] !== null ? Number(Number(row[cTransfer]).toFixed(2)) : 0;
        let b2b = cB2B >= 0 && row[cB2B] !== undefined && row[cB2B] !== null ? Math.round(Number(row[cB2B])) : 0;
        let b2c = cB2C >= 0 && row[cB2C] !== undefined && row[cB2C] !== null ? Math.round(Number(row[cB2C])) : 0;
        let storageTemp = cStorage >= 0 && row[cStorage] ? String(row[cStorage]).trim() : null;
        let stability = cStability >= 0 && row[cStability] ? String(row[cStability]).trim() : null;
        let specimenPrep = cSpecimenPrep >= 0 && row[cSpecimenPrep] ? String(row[cSpecimenPrep]).trim() : null;
        let patientPrep = cPatientPrep >= 0 && row[cPatientPrep] ? String(row[cPatientPrep]).trim() : null;
        let department = cDept >= 0 && row[cDept] ? String(row[cDept]).trim() : null;
        let clinicalUtility = cUtility >= 0 && row[cUtility] ? String(row[cUtility]).trim() : null;
        let pkgInfo = cPkgInfo >= 0 && row[cPkgInfo] ? String(row[cPkgInfo]).trim() : null;
        let specialty = cSpecialty >= 0 && row[cSpecialty] ? String(row[cSpecialty]).trim() : null;
        let testScheduleDays = cSchedDays >= 0 && row[cSchedDays] ? String(row[cSchedDays]).trim() : null;
        let testScheduleTime = cSchedTime >= 0 ? formatScheduleTime(row[cSchedTime]) : null;
        let reportedOn = cReportedOn >= 0 && row[cReportedOn] ? String(row[cReportedOn]).trim() : null;
        let reportTemplate = cReportTemplate >= 0 ? parseCellLink(sheet, r, cReportTemplate, row[cReportTemplate]) : null;
        let consentRequired = cConsentReq >= 0 && row[cConsentReq] ? String(row[cConsentReq]).trim() : null;
        let consentUrl = cConsentUrl >= 0 ? parseCellLink(sheet, r, cConsentUrl, row[cConsentUrl]) : null;
        let nablSymbol = cNabl >= 0 && row[cNabl] ? String(row[cNabl]).trim() : null;
        let tat = cTat >= 0 && row[cTat] ? String(row[cTat]).trim() : reportedOn;

        const meta = metaMap.get(code);
        if (meta) {
          if (!paramName && meta.paramName) paramName = meta.paramName;
          if ((!rawTech || rawTech === 'Specialised') && meta.methodology) rawTech = meta.methodology;
          if ((!sample || sample === 'Serum') && meta.sampleType) sample = meta.sampleType;
          if (!container && meta.container) container = meta.container;
          if (!sampleVolume && meta.volume) sampleVolume = meta.volume;
          if (!storageTemp && meta.storageTemp) storageTemp = meta.storageTemp;
          if (!stability && meta.stability) stability = meta.stability;
          if (!specimenPrep && meta.specimenPrep) specimenPrep = meta.specimenPrep;
          if (!patientPrep && meta.patientPrep) patientPrep = meta.patientPrep;
          if (!department && meta.department) department = meta.department;
          if (!clinicalUtility && meta.clinicalUtility) clinicalUtility = meta.clinicalUtility;
          if (!pkgInfo && meta.pkgInfo) pkgInfo = meta.pkgInfo;
          if (!serviceClassification && meta.serviceClassification) serviceClassification = meta.serviceClassification;
          if (!specialty && meta.specialty) specialty = meta.specialty;
          if (!testScheduleDays && meta.testScheduleDays) testScheduleDays = meta.testScheduleDays;
          if (!testScheduleTime && meta.testScheduleTime) testScheduleTime = meta.testScheduleTime;
          if (!reportedOn && meta.reportedOn) reportedOn = meta.reportedOn;
          if (!reportTemplate && meta.reportTemplate) reportTemplate = meta.reportTemplate;
          if (!consentRequired && meta.consentRequired) consentRequired = meta.consentRequired;
          if (!consentUrl && meta.consentUrl) consentUrl = meta.consentUrl;
          if (!nablSymbol && meta.nablSymbol) nablSymbol = meta.nablSymbol;
          if (!tat && meta.tat) tat = meta.tat;
        }

        const techObj = getTechObj(rawTech);
        const cra = Math.round(b2c - b2b);
        const resolvedServiceClass = serviceClassification || classification || "LCT Specialised";

        let isProfileRow = false;
        let params = null;

        if (mode === 'profile') {
          isProfileRow = true;
          params = extractProfileParams(paramName, pkgInfo, desc);
        } else if (mode === 'test') {
          isProfileRow = false;
        } else {
          // Legacy auto-detection when reading a single combined sheet
          const isSingleGeneExon = /mutation analysis\s*\(exon|gene sequencing\s*\(exon/i.test(desc) || /mutation analysis\s*\(exon|gene sequencing\s*\(exon/i.test(paramName);
          if (!isSingleGeneExon) {
            const candidate = extractProfileParams(paramName, pkgInfo, '');
            if (candidate.length > 1) {
              params = candidate;
              isProfileRow = true;
            }
          }
        }

        let name = desc;
        if (!name.endsWith('*')) {
          name = name + '*';
        }
        const aliases = [name, desc, code, paramName, classification, serviceClassification, specialty, ...(params || [])].filter(Boolean);
        if (name.endsWith('*')) aliases.push(desc.replace(/\*$/, '').trim());

        const lctMeta = {
          container,
          sampleVolume,
          storageTemp,
          stability,
          specimenPrep,
          patientPrep,
          department: department || "Specialised",
          clinicalUtility,
          pkgInfo,
          serviceClassification: resolvedServiceClass,
          specialty,
          testScheduleDays,
          testScheduleTime,
          reportedOn,
          reportTemplate,
          consentRequired,
          consentUrl,
          nablSymbol,
          tat
        };

        const sampleSlug = sample.toLowerCase().replace(/[^a-z0-9]/g, '-');

        if (isProfileRow) {
          const pkgParams = (params && params.length) ? params : [paramName || desc];
          const pkgId = `lct-${code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
          const displayOrder = packages.length + 1;
          packages.push({
            id: pkgId,
            displayOrder,
            code,
            displayCode: code,
            name,
            rawName: desc,
            description: `${desc} (${pkgParams.length} parameter${pkgParams.length === 1 ? '' : 's'}) processed at LCT.`,
            categoryId: classification ? classification.toLowerCase().replace(/[^a-z0-9]/g, '-') : "lct",
            departmentId: department ? department.toLowerCase().replace(/[^a-z0-9]/g, '-') : "specialised",
            category: classification || "LCT",
            department: department || "Specialised",
            processedAt: "LCT",
            lab: "LCT",
            isLct: true,
            lctMeta,
            cprt,
            pricing: { b2b, b2c, margin: cra },
            b2b,
            b2c,
            cra,
            b2b_usd: AVM.convertInrToUsd ? AVM.convertInrToUsd(b2b) : Math.round((Math.round(b2b / 10) * 10) / 80 * 100) / 100,
            b2c_usd: AVM.convertInrToUsd ? AVM.convertInrToUsd(b2c) : Math.round((Math.round(b2c / 10) * 10) / 80 * 100) / 100,
            cra_usd: Math.round(((AVM.convertInrToUsd ? AVM.convertInrToUsd(b2c) : Math.round((Math.round(b2c / 10) * 10) / 80 * 100) / 100) - (AVM.convertInrToUsd ? AVM.convertInrToUsd(b2b) : Math.round((Math.round(b2b / 10) * 10) / 80 * 100) / 100)) * 100) / 100,
            testCount: pkgParams.length,
            codes: [code],
            parameters: pkgParams,
            contentsText: pkgParams.join(', '),
            items: pkgParams.map(p => ({
              name: p,
              code,
              tech: techObj.label,
              techId: techObj.id,
              sample,
              sampleId: sampleSlug
            })),
            sample,
            sampleId: sampleSlug,
            tech: techObj.label,
            techId: techObj.id,
            tat,
            container,
            sampleVolume,
            storageTemp,
            stability,
            specimenPrep,
            patientPrep,
            clinicalUtility,
            pkgInfo,
            serviceClassification: resolvedServiceClass,
            specialty,
            testScheduleDays,
            testScheduleTime,
            reportedOn,
            reportTemplate,
            consentRequired,
            consentUrl,
            nablSymbol,
            aliases,
            active: true
          });
        } else {
          const sr = startSr + tests.length + 1;
          tests.push({
            sr,
            code,
            displayCode: code,
            name,
            parameterName: paramName || desc,
            aliases,
            tech: techObj.label,
            techId: techObj.id,
            sample,
            sampleId: sampleSlug,
            b2b,
            b2c,
            cprt,
            cra,
            b2b_usd: AVM.convertInrToUsd ? AVM.convertInrToUsd(b2b) : Math.round((Math.round(b2b / 10) * 10) / 80 * 100) / 100,
            b2c_usd: AVM.convertInrToUsd ? AVM.convertInrToUsd(b2c) : Math.round((Math.round(b2c / 10) * 10) / 80 * 100) / 100,
            cra_usd: Math.round(((AVM.convertInrToUsd ? AVM.convertInrToUsd(b2c) : Math.round((Math.round(b2c / 10) * 10) / 80 * 100) / 100) - (AVM.convertInrToUsd ? AVM.convertInrToUsd(b2b) : Math.round((Math.round(b2b / 10) * 10) / 80 * 100) / 100)) * 100) / 100,
            categoryId: classification ? classification.toLowerCase().replace(/[^a-z0-9]/g, '-') : "lct",
            departmentId: department ? department.toLowerCase().replace(/[^a-z0-9]/g, '-') : "specialised",
            category: classification || "LCT",
            department: department || "Specialised",
            displayOrder: sr,
            fastingRequired: (patientPrep && patientPrep.toLowerCase().includes('fasting') && !patientPrep.toLowerCase().includes('not required')) ? true : false,
            homeCollection: true,
            reportType: "Digital",
            isLct: true,
            lctMeta,
            container,
            sampleVolume,
            storageTemp,
            stability,
            specimenPrep,
            patientPrep,
            clinicalUtility,
            pkgInfo,
            serviceClassification: resolvedServiceClass,
            specialty,
            testScheduleDays,
            testScheduleTime,
            reportedOn,
            reportTemplate,
            consentRequired,
            consentUrl,
            nablSymbol,
            tat,
            processedAt: "LCT",
            active: true
          });
        }
      }
    }

    if (hasDividedSheets) {
      if (testsSheetName && wb.Sheets[testsSheetName]) {
        parseSheetRows(wb.Sheets[testsSheetName], 'test');
      }
      if (profilesSheetName && wb.Sheets[profilesSheetName]) {
        parseSheetRows(wb.Sheets[profilesSheetName], 'profile');
      }
    } else if (legacySheetName && wb.Sheets[legacySheetName]) {
      parseSheetRows(wb.Sheets[legacySheetName], 'auto');
    }

    return { tests, packages };
  }

  let catalog = null;

  function buildCatalog(rawTests, rawPackages) {
    const techById = Object.fromEntries(TECHNOLOGIES.map(t => [t.id, t]));
    const sampleById = Object.fromEntries(SAMPLES.map(s => [s.id, s]));
    const categoryById = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
    const departmentById = Object.fromEntries(DEPARTMENTS.map(d => [d.id, d]));
    const parameterById = Object.fromEntries(PARAMETERS.map(p => [p.id, p]));

    const joined = rawTests.map(t => {
      const techObj = getTechObj(t.tech || (techById[t.techId] ? techById[t.techId].label : t.techId));
      return {
        ...t,
        displayCode: t.displayCode || t.code,
        tech: techObj.label,
        techId: techObj.id,
        sample: t.sample || (sampleById[t.sampleId] ? sampleById[t.sampleId].label : t.sampleId),
        category: t.category || (categoryById[t.categoryId] ? categoryById[t.categoryId].label : null),
        department: t.department || (departmentById[t.departmentId] ? departmentById[t.departmentId].label : null),
        processedAt: t.processedAt || "LPL",
      };
    });

    rawPackages.forEach(p => {
      const techObj = getTechObj(p.tech || (techById[p.techId] ? techById[p.techId].label : p.techId));
      p.tech = techObj.label;
      p.techId = techObj.id;
      if (p.items) {
        p.items.forEach(it => {
          const itObj = getTechObj(it.tech || (techById[it.techId] ? techById[it.techId].label : it.techId));
          it.tech = itObj.label;
          it.techId = itObj.id;
        });
      }
    });

    const allSampleLabels = new Set(SAMPLES.map(s => s.label));
    [...joined, ...rawPackages].forEach(t => {
      if (t.sample && !allSampleLabels.has(t.sample)) {
        allSampleLabels.add(t.sample);
        SAMPLES.push({ id: t.sample.toLowerCase().replace(/[^a-z0-9]/g, '-'), label: t.sample });
      }
    });

    const allCatLabels = new Set(CATEGORIES.map(c => c.label));
    [...joined, ...rawPackages].forEach(t => {
      if (t.category && !allCatLabels.has(t.category)) {
        allCatLabels.add(t.category);
        CATEGORIES.push({ id: t.category.toLowerCase().replace(/[^a-z0-9]/g, '-'), label: t.category });
      }
    });

    const byCode = Object.fromEntries(joined.map(t => [t.code, t]));
    joined.forEach(t => {
      if (t.displayCode && !byCode[t.displayCode]) byCode[t.displayCode] = t;
      (t.aliases || []).forEach(a => {
        if (!byCode[a]) byCode[a] = t;
      });
      [t.code, t.displayCode, ...(t.aliases || [])].forEach(c => {
        if (!c) return;
        const u = String(c).toUpperCase();
        if (!byCode[u]) byCode[u] = t;
      });
    });

    rawPackages.forEach(p => {
      const pr = (AVM.modules && AVM.modules.calculations && AVM.modules.calculations.packagePricing)
        ? AVM.modules.calculations.packagePricing(p)
        : (p.pricing || {});
      if (p.b2b === undefined && pr.b2b !== undefined) p.b2b = pr.b2b;
      if (p.b2c === undefined && pr.b2c !== undefined) p.b2c = pr.b2c;
      if (p.cra === undefined && pr.margin !== undefined) p.cra = pr.margin;
      if (p.code && !byCode[p.code]) byCode[p.code] = p;
      if (p.displayCode && !byCode[p.displayCode]) byCode[p.displayCode] = p;
    });

    const techColors = Object.fromEntries(TECHNOLOGIES.map(t => [t.label, t]));
    const packageById = Object.fromEntries(rawPackages.map(p => [p.id, p]));

    const conflictGroupsByCode = {};
    (AVM.CONFIG && AVM.CONFIG.CONFLICT_GROUPS || []).forEach(group => {
      group.codes.forEach(code => {
        (conflictGroupsByCode[code] = conflictGroupsByCode[code] || []).push(group);
      });
    });

    rawPackages.forEach(applyDerivedRules);
    deriveGroups(rawPackages, byCode);

    // A panel reports several results off one sample, and the lab counts them: the hemogram is
    // one line in a profile's contents and 28 results on the report, which is the only way the
    // AVM 2-5 totals in the source workbook add up. The parameters themselves are not listed
    // in a profile - they belong on the report - but they are counted, and the count is shown
    // next to the panel's name.
    joined.forEach(t => {
      const params = TEST_PARAMETERS[t.code];
      if (params && params.length > 1) t.paramCount = params.length;
    });

    const standaloneTests = joined.filter(t => !t.profileOnly);

    return {
      tests: joined,
      standaloneTests,
      byCode,
      technologies: TECHNOLOGIES,
      techById,
      techColors,
      samples: SAMPLES,
      sampleById,
      categories: CATEGORIES,
      categoryById,
      departments: DEPARTMENTS,
      departmentById,
      packages: rawPackages,
      packageById,
      parameters: PARAMETERS,
      parameterById,
      testParameters: TEST_PARAMETERS,
      conflictGroupsByCode,
    };
  }

  function formatTatHours(hrs) {
    const n = Number(hrs);
    if (!Number.isFinite(n) || n <= 0) return null;
    if (n >= 48 && n % 24 === 0) return `${n / 24} days`;
    return `${n} hrs`;
  }

  function formatGroupLabel(name) {
    const s = String(name || "").trim().replace(/\s+/g, " ");
    if (!s) return "";
    const keepUpper = new Set(["BHCG", "HB27", "IFANA", "TDM", "TG", "RH", "VITAMIN-A", "VITAMIN-D", "VITAMIN-E"]);
    return s.split(" ").map(w => {
      const u = w.toUpperCase();
      if (keepUpper.has(u)) return u;
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    }).join(" ");
  }

  function buildDubaiCatalog(priceListData, filtersData) {
    const cfg = AVM.CONFIG || {};
    cfg.IS_NATIVE_API_CURRENCY = true;
    const cty = cfg.COUNTRY || {};
    const currencyCode = priceListData.currencyCode || cty.currency || "AED";
    const decimals = typeof priceListData.decimalPoints === "number" ? priceListData.decimalPoints : (cty.decimals ?? 2);
    if (cfg.COUNTRY) {
      cfg.COUNTRY.currency = currencyCode;
      cfg.COUNTRY.decimals = decimals;
    }
    const isHighUnit = currencyCode === "BHD" || currencyCode === "OMR";
    cfg.PRICE_BANDS = isHighUnit
      ? [
          { id: "under-5", label: `Under ${currencyCode} 5`, max: 4.999 },
          { id: "5-15", label: `${currencyCode} 5 – ${currencyCode} 15`, min: 5, max: 15 },
          { id: "15-35", label: `${currencyCode} 15 – ${currencyCode} 35`, min: 15.001, max: 35 },
          { id: "above-35", label: `Above ${currencyCode} 35`, min: 35.001 },
        ]
      : [
          { id: "under-50", label: `Under ${currencyCode} 50`, max: 49.99 },
          { id: "50-150", label: `${currencyCode} 50 – ${currencyCode} 150`, min: 50, max: 150 },
          { id: "150-350", label: `${currencyCode} 150 – ${currencyCode} 350`, min: 150.01, max: 350 },
          { id: "above-350", label: `Above ${currencyCode} 350`, min: 350.01 },
        ];

    const rawItems = Array.isArray(priceListData.items) ? priceListData.items : [];
    const tests = [];
    const packages = [];
    const usedTestCodes = new Set();
    const byProductId = {};
    const labsMap = new Map();

    const PROFILE_TYPES = new Set(["PROFILE", "P8", "CUSTOM PROFILE", "OTHER PROFILE"]);

    rawItems.forEach((it, idx) => {
      const productId = Number(it.productId);
      const catCode = String(it.categoryCode || "").toUpperCase();
      const catName = String(it.categoryName || "").trim();
      const prodType = String(it.productType || "TEST").toUpperCase();
      const isProfile = catCode === "AVM" || catCode === "WELLNESS" || PROFILE_TYPES.has(prodType);
      const labCode = String(it.labCode || "AVM Labs").trim();
      const processedAt = it.isLPL !== false ? "LPL" : "CRL";
      const priceVal = Number(it.price) || 0;
      const tatStr = formatTatHours(it.processTat);
      const shortCode = String(it.shortName || it.productCode || productId).trim();
      const name = String(it.productName || it.productCode || "").trim();
      const count = Number(it.includedTestCount) || 1;

      if (!labsMap.has(labCode)) {
        labsMap.set(labCode, { id: it.labId || 1, code: labCode, processedAt, count: 0 });
      }
      labsMap.get(labCode).count += 1;

      if (isProfile) {
        const pkgObj = {
          id: `dubai-${productId}`,
          productId,
          sr: idx + 1,
          code: shortCode,
          displayCode: shortCode,
          productCode: String(it.productCode || shortCode).trim(),
          name,
          category: catName || "Profiles",
          categoryCode: catCode || "WELLNESS",
          categoryName: catName || "Wellness Profiles",
          categoryId: (catCode || "wellness").toLowerCase(),
          productType: prodType,
          labId: it.labId || 1,
          labCode,
          processedAt,
          isLPL: it.isLPL !== false,
          isFasting: Boolean(it.isFasting),
          fastingRequired: Boolean(it.isFasting),
          processTat: Number(it.processTat) || 0,
          tat: tatStr,
          testCount: count,
          includedTestCount: count,
          pricing: { b2b: null, b2c: priceVal },
          b2b: null,
          b2c: priceVal,
          cra: null,
          codes: [],
          items: [],
          calculatedParams: [],
          sample: "See details",
          sampleId: "serum",
          tech: labCode,
          techId: "dubai-lpl",
          displayOrder: typeof it.displayOrder === "number" ? it.displayOrder : idx + 1,
          aliases: [name, it.productCode, it.shortName, catName, labCode].filter(Boolean),
          isDubaiApi: true,
          currencyCode,
          active: true,
        };
        packages.push(pkgObj);
        byProductId[productId] = pkgObj;
      } else {
        let code = shortCode;
        if (usedTestCodes.has(code)) {
          code = `${shortCode}_${productId}`;
        }
        usedTestCodes.add(code);

        const testObj = {
          sr: idx + 1,
          productId,
          code,
          displayCode: shortCode,
          productCode: String(it.productCode || shortCode).trim(),
          name,
          category: catName || "Tests",
          categoryCode: catCode || "TESTS",
          categoryName: catName || "Tests",
          categoryId: (catCode || "tests").toLowerCase(),
          productType: prodType,
          labId: it.labId || 1,
          labCode,
          processedAt,
          isLPL: it.isLPL !== false,
          isFasting: Boolean(it.isFasting),
          fastingRequired: Boolean(it.isFasting),
          processTat: Number(it.processTat) || 0,
          tat: tatStr,
          paramCount: count,
          includedTestCount: count,
          b2b: null,
          b2c: priceVal,
          cra: null,
          sample: "See details",
          sampleId: "serum",
          tech: labCode,
          techId: "dubai-lpl",
          department: labCode,
          displayOrder: typeof it.displayOrder === "number" ? it.displayOrder : idx + 1,
          aliases: [name, it.productCode, it.shortName, catName, labCode].filter(Boolean),
          isDubaiApi: true,
          currencyCode,
          active: true,
        };
        tests.push(testObj);
        byProductId[productId] = testObj;
      }
    });

    const dubaiFilters = (Array.isArray(filtersData) ? filtersData : [])
      .filter(g => g && g.name)
      .slice()
      .sort((a, b) => (Number(b.products) || 0) - (Number(a.products) || 0))
      .map(g => ({
        id: g.name,
        rawName: g.name,
        count: Number(g.products) || 0,
        label: `${formatGroupLabel(g.name)} (${Number(g.products) || 0})`,
      }));

    const byCode = {};
    tests.forEach(t => {
      byCode[t.code] = t;
      byCode[String(t.code).toUpperCase()] = t;
      if (t.displayCode && !byCode[t.displayCode]) byCode[t.displayCode] = t;
      if (t.productId) byCode[String(t.productId)] = t;
    });
    const packageById = {};
    packages.forEach(p => {
      packageById[p.id] = p;
      if (p.productId) packageById[String(p.productId)] = p;
      if (p.code && !byCode[p.code]) byCode[p.code] = p;
    });

    const techColors = Object.fromEntries(TECHNOLOGIES.map(t => [t.label, t]));
    techColors["AVM Labs"] = { id: "dubai-lpl", label: "AVM Labs", fg: "#3730A3", bd: "#6366F1", bg: "#EEF2FF" };

    return {
      isDubaiApi: true,
      dubaiLocationId: priceListData.locationId || (cty.locationId || 6),
      dubaiLocationCode: cty.locationCode || "DUBL",
      dubaiLocationName: cty.locationLabel || cty.name || "Dubai, UAE",
      dubaiCurrency: currencyCode,
      dubaiDecimals: decimals,
      dubaiCategories: priceListData.categories || [],
      dubaiFilters,
      dubaiLabs: [...labsMap.values()],
      byProductId,
      tests,
      standaloneTests: tests,
      byCode,
      technologies: [{ id: "AVM Labs", label: "AVM Labs (LPL)" }],
      techById: {},
      techColors,
      samples: [
        { id: "fasting", label: "Fasting Required" },
        { id: "non-fasting", label: "Non-Fasting" },
      ],
      sampleById: {},
      categories: dubaiFilters,
      categoryById: Object.fromEntries(dubaiFilters.map(c => [c.id, c])),
      departments: DEPARTMENTS,
      departmentById: Object.fromEntries(DEPARTMENTS.map(d => [d.id, d])),
      packages,
      packageById,
      parameters: PARAMETERS,
      parameterById: Object.fromEntries(PARAMETERS.map(p => [p.id, p])),
      testParameters: TEST_PARAMETERS,
      conflictGroupsByCode: {},
    };
  }

  async function loadCatalog() {
    if (catalog) return catalog;

    // Live GCC Location API integration (DUBL:6, RIYL:16, KHOL:15, BAHL:1, MUSL:9)
    const cfg = AVM.CONFIG || {};
    const activeLocId = (cfg.COUNTRY && cfg.COUNTRY.locationId) || (cfg.DUBAI_API && cfg.DUBAI_API.LOCATION_ID);
    if (activeLocId && cfg.DUBAI_API && cfg.DUBAI_API.ENABLED && AVM.api && AVM.api.dubai) {
      try {
        const [priceListData, filtersData] = await Promise.all([
          AVM.api.dubai.fetchPriceList({ locationId: activeLocId, pageSize: 500 }),
          AVM.api.dubai.fetchFilters(activeLocId).catch(err => {
            console.warn(`GCC filters API failed for LocationId=${activeLocId}, continuing without group filters:`, err);
            return [];
          }),
        ]);
        if (priceListData && Array.isArray(priceListData.items) && priceListData.items.length > 0) {
          catalog = buildDubaiCatalog(priceListData, filtersData);
          return catalog;
        }
      } catch (apiErr) {
        console.warn(`GCC live API unavailable for LocationId=${activeLocId}, falling back to Excel catalog:`, apiErr);
        cfg.IS_NATIVE_API_CURRENCY = false;
      }
    }

    try {
      const isNested = window.location.pathname.includes('/pages/');
      const prefix = isNested ? '../' : '';
      const b2bFilename = 'B2B-TEST-MENU.xlsx';
      const crlFilename = 'CRL-TEST-MENU.xlsx';
      const lctFilename = 'LCT MENU17.10.2026(Tests&Profiles).xlsx';

      const candidateUrls = [
        prefix + encodeURI(b2bFilename),
        prefix + 'b2b-test-menu.xlsx',
        prefix + b2bFilename,
        '/' + encodeURI(b2bFilename),
        '/b2b-test-menu.xlsx',
        prefix + encodeURI(crlFilename),
        prefix + 'crl-test-menu.xlsx',
        prefix + crlFilename,
        '/' + encodeURI(crlFilename),
        '/crl-test-menu.xlsx'
      ];

      const lctCandidates = [
        prefix + 'lct-menu.xlsx',
        prefix + encodeURI(lctFilename),
        prefix + lctFilename,
        prefix + encodeURIComponent(lctFilename),
        '/lct-menu.xlsx',
        '/' + encodeURI(lctFilename),
        '/' + encodeURIComponent(lctFilename),
        prefix + encodeURI('LCT MENU 17.10.2026.xlsx'),
        '/' + encodeURI('LCT MENU 17.10.2026.xlsx'),
        prefix + 'LCT-MENU17.10.2026.xlsx',
        '/LCT-MENU17.10.2026.xlsx'
      ];

      function isValidXlsxBuffer(buf) {
        if (!buf || buf.byteLength < 4) return false;
        const bytes = new Uint8Array(buf, 0, 4);
        // Valid .xlsx (OOXML ZIP) files always begin with PK\x03\x04 (0x50, 0x4B)
        return bytes[0] === 0x50 && bytes[1] === 0x4B;
      }

      async function fetchFirst(urls) {
        for (const url of urls) {
          try {
            const attempt = await fetch(url, { cache: 'no-cache' });
            if (!attempt.ok) continue;
            const ct = (attempt.headers && attempt.headers.get && attempt.headers.get('content-type')) || '';
            if (/text\/html/i.test(ct)) continue;
            const buf = await attempt.arrayBuffer();
            if (isValidXlsxBuffer(buf)) return buf;
          } catch (e) { }
        }
        return null;
      }

      if (!window.XLSX) {
        throw new Error('SheetJS (XLSX) library not found in window. Ensure xlsx.full.min.js is loaded.');
      }

      const [b2bBuffer, lctBuffer] = await Promise.all([
        fetchFirst(candidateUrls),
        fetchFirst(lctCandidates)
      ]);

      if (!b2bBuffer) {
        throw new Error(`Failed to fetch B2B Excel sheet from candidates (${candidateUrls.join(', ')})`);
      }

      const wb = window.XLSX.read(b2bBuffer, { type: 'array' });
      const { tests, packages } = parseWorkbook(wb);

      if (lctBuffer) {
        try {
          const lctWb = window.XLSX.read(lctBuffer, { type: 'array' });
          const { tests: lctTests, packages: lctPackages } = parseLctWorkbook(lctWb, tests.length);
          tests.push(...lctTests);
          packages.push(...lctPackages);
        } catch (lctErr) {
          console.warn('Could not parse LCT workbook:', lctErr);
        }
      }

      catalog = buildCatalog(tests, packages);
      return catalog;
    } catch (err) {
      console.error('Error loading catalog from Excel sheet:', err);
      throw err;
    }
  }

  function getCatalog() {
    if (!catalog) throw new Error("Catalog not loaded yet — call loadCatalog() first");
    return catalog;
  }

  function getTests() { return getCatalog().tests; }
  function getTestByCode(code) { return getCatalog().byCode[code] || null; }
  function getPackages() { return getCatalog().packages; }
  function getCategories() { return getCatalog().categories; }
  function getDepartments() { return getCatalog().departments; }
  function getTechnologies() { return getCatalog().technologies; }
  function getSamples() { return getCatalog().samples; }

  /* Derived results a profile reports on top of the tests it runs.
   *
   * A profile carrying Total and Direct Bilirubin also reports Indirect Bilirubin; one with
   * Total Protein and Albumin reports Globulin and the A:G ratio; one with HbA1c reports the
   * average blood glucose. The source workbook does not list any of them, so a profile looked
   * smaller than the report it produces - BASIC METABOLIC PROFILE showed HbA1c with no ABG
   * beside it.
   *
   * Only the LPL profiles used to get these, because that sheet spells them out by hand. The
   * rules below are read off those same LPL rows and each one was checked against LIMS, where
   * every result here exists as a product of its own (BILI, SEGB, A/GR, OT/PT, B/CR, UR/CR,
   * EGFR, %TSA, UIBC, NHDL, TC/H, VLDL, TG/H, LDL/, HDL/, APB/, ABG, VD2). Applied back to the
   * LPL sheet they reproduce its own test counts exactly, which is why they are trusted here.
   *
   * A rule fires only when every test it is derived from is in the profile.
   */
  const DERIVED_RULES = [
    { from: ['BILT', 'BILD'], name: 'Indirect Bilirubin' },
    { from: ['PROT', 'SALB'], name: 'Serum Globulin' },
    { from: ['PROT', 'SALB'], name: 'A:G Ratio' },
    { from: ['SGOT', 'SGPT'], name: 'SGOT / SGPT Ratio (AST/ALT Ratio)' },
    { from: ['BUN', 'SCRE'], name: 'BUN / Creatinine Ratio' },
    { from: ['UREA', 'SCRE'], name: 'Urea / Serum Creatinine Ratio' },
    { from: ['SCRE'], name: 'eGFR' },
    { from: ['IRON', 'TIBC'], name: 'Transferrin Saturation (%)' },
    { from: ['IRON', 'TIBC'], name: 'UIBC' },
    { from: ['CHOL', 'HCHO'], name: 'Non-HDL Cholesterol' },
    { from: ['CHOL', 'HCHO'], name: 'Total Cholesterol / HDL Cholesterol Ratio' },
    { from: ['TRIG'], name: 'VLDL Cholesterol' },
    { from: ['TRIG', 'HCHO'], name: 'Triglycerides / HDL Cholesterol Ratio' },
    { from: ['LDL', 'HCHO'], name: 'LDL Cholesterol / HDL Cholesterol Ratio' },
    { from: ['LDL', 'HCHO'], name: 'HDL Cholesterol / LDL Cholesterol Ratio' },
    { from: ['APOA', 'APOB'], name: 'Apo B / Apo A1 Ratio' },
    { from: ['A1C'], name: 'ABG (Average Blood Glucose)' },
    { from: ['VITDC', 'VITD3'], name: 'Vitamin D2 (Ergocalciferol)' },
  ];

  /* Break a speciality profile into the panels it is actually made of.
   *
   * The LPL rows in the workbook name their own parts - Lipid Profile, Liver Profile and so on
   * - so AVM 1 to 5 already read as a list of panels. The speciality rows name nothing: Basic
   * Metabolic arrives as eighteen loose codes, which is a wall of chips with no shape to it.
   *
   * Those eighteen are not arbitrary. They are the Liver panel, the Kidney panel, the Iron
   * panel and three tests on their own - so the shapes are read off the LPL profiles already
   * parsed above, and a speciality profile that contains every code of one of them is shown as
   * carrying that panel. Nothing is hardcoded here; change the Liver Profile row in the
   * workbook and this follows it.
   *
   * What is left over goes in one group at the end. On the bigger profiles that tail is long -
   * the hormones, vitamins and tumour markers that belong to no named panel - and naming those
   * is the lab's call, not something to invent here.
   */
  function deriveGroups(packages, byCode) {
    const byName = {};
    packages.forEach(p => { byName[String(p.name || '').trim().toLowerCase()] = p; });

    const shapeOf = (name, label) => {
      const src = byName[name];
      const codes = src ? (src.codes || []).map(c => String(c).toUpperCase()) : [];
      return { label: label || (src ? src.name : name), codes };
    };

    // Largest first, so Liver claims its eight before a smaller panel can take one of them.
    const shapes = [
      shapeOf('liver profile'),
      shapeOf('kidney profile'),
      shapeOf('lipid profile'),
      shapeOf('advance thyroid profile'),
      shapeOf('total thyroid profile'),
      shapeOf('iron profile'),
      shapeOf('pancreatic profile'),
      shapeOf('vitamin profile'),
      { label: 'Complete Blood Count', codes: ['CBC'] },
      { label: 'Diabetes Screen', codes: ['A1C'] },
    ].filter(s => s.codes.length)
      .sort((a, b) => b.codes.length - a.codes.length);

    packages.forEach(pkg => {
      if (pkg.groups && pkg.groups.length) return;          // the workbook already said
      const codes = (pkg.codes || []).map(c => String(c).toUpperCase());
      if (codes.length < 2) return;

      const have = new Set(codes);
      const used = new Set();
      const groups = [];

      shapes.forEach(shape => {
        if (!shape.codes.every(c => have.has(c))) return;
        if (shape.codes.some(c => used.has(c))) return;     // already claimed by a bigger panel
        groups.push({ label: shape.label, codes: shape.codes.slice() });
        shape.codes.forEach(c => used.add(c));
      });

      if (!groups.length) return;                            // nothing recognisable: leave it flat

      // A short tail reads better as the tests themselves - the reference profiles name a lone
      // Thyroid-Stimulating Hormone or Magnesium rather than burying it under a heading that
      // says nothing. A long tail does not: twenty-four headings is not a grouping.
      const rest = codes.filter(c => !used.has(c));
      if (rest.length && rest.length <= 3) {
        rest.forEach(c => {
          const t = byCode[c];
          groups.push({ label: t ? t.name : c, codes: [c] });
        });
      } else if (rest.length) {
        groups.push({ label: 'Additional tests', codes: rest });
      }

      // Each panel reports its own derived results, the same way its standalone version does.
      groups.forEach(applyDerivedRules);
      pkg.groups = groups;
    });
  }

  function applyDerivedRules(pkg) {
    const have = new Set((pkg.codes || []).map(c => String(c).toUpperCase()));
    const out = (pkg.calculatedParams || []).slice();
    DERIVED_RULES.forEach(rule => {
      if (!rule.from.every(c => have.has(c))) return;
      // The LPL rows already name most of these; never list one twice.
      if (!out.includes(rule.name)) out.push(rule.name);
    });
    pkg.calculatedParams = out;
  }

  function getParametersForTest(code) {
    const cat = getCatalog();
    const test = cat.byCode[code];
    if (!test) return [];
    const ids = cat.testParameters[code];
    if (ids && ids.length) {
      return ids.map(id => cat.parameterById[id]).filter(Boolean);
    }
    return [{ id: null, name: test.name, unit: null }];
  }

  AVM.data = {
    loadCatalog,
    getCatalog,
    getTests,
    getTestByCode,
    getPackages,
    getCategories,
    getDepartments,
    getTechnologies,
    getSamples,
    getParametersForTest,
  };
})();
