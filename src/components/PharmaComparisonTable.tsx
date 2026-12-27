'use client';

import React, { useMemo, useState } from 'react';
import { Flashcard } from '@/types/database';
import { Table2, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

type CellBadge = 'pro' | 'con' | 'warn' | 'neutral';

interface TableCellData {
  text: string;
  sub?: string;
  badge?: CellBadge;
}

interface PharmaTableDef {
  id: string;
  title: string;
  subtitle: string;
  accent: 'indigo' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet';
  headers: string[];
  colWidths?: string[];
  rows: {
    rowLabel: string;
    rowTone?: 'emerald' | 'rose' | 'amber' | 'cyan' | 'violet' | 'slate' | 'indigo';
    cells: (string | TableCellData)[];
  }[];
  keywords: RegExp;
}

const PHARMA_TABLES: PharmaTableDef[] = [
  {
    id: 'clinical-trials',
    title: 'Clinical Trial Phases & Drug Development',
    subtitle: 'Participants, Purpose & Marketing Status',
    accent: 'indigo',
    headers: ['Phase', 'Subjects', 'Primary Goal', 'Market'],
    colWidths: ['18%', '24%', '40%', '18%'],
    keywords: /\b(phase\s*(0|i|ii|iii|iv|1|2|3|4|v|5)\b|clinical trials?|post[- ]?marketing surveillance|pharmacovigilance|healthy volunteers|new drug application|\bnda\b)/i,
    rows: [
      {
        rowLabel: 'Phase 0',
        rowTone: 'slate',
        cells: ['10–15 healthy', 'Microdosing (PK/PD)', { text: 'No', sub: '✗ Pre-Phase I', badge: 'con' }],
      },
      {
        rowLabel: 'Phase I',
        rowTone: 'cyan',
        cells: ['20–100 healthy*', { text: 'Safety & MTD', sub: '*Patients in oncology' }, { text: 'No', sub: '✗ Not marketed', badge: 'con' }],
      },
      {
        rowLabel: 'Phase II',
        rowTone: 'amber',
        cells: ['100–500 patients', 'Efficacy & Dose-ranging', { text: 'No', sub: '✗ Highest failure', badge: 'con' }],
      },
      {
        rowLabel: 'Phase III',
        rowTone: 'violet',
        cells: ['1,000–3,000+ pts', 'Confirm efficacy (RCT)', { text: 'NDA Filed', sub: '✓ Pre-approval', badge: 'warn' }],
      },
      {
        rowLabel: 'Phase IV',
        rowTone: 'emerald',
        cells: ['General population', 'Rare ADRs & long-term', { text: 'Marketed', sub: '✓ Post-marketing', badge: 'pro' }],
      },
    ],
  },
  {
    id: 'drug-categories',
    title: 'Special Drug & Schedule Categories',
    subtitle: 'Orphan, Essential & Regulatory Schedules',
    accent: 'cyan',
    headers: ['Category', 'Definition / Rule', 'Key Fact'],
    colWidths: ['25%', '43%', '32%'],
    keywords: /\b(orphan drugs?|orphan receptors?|essential drugs?|essential medicines?|schedule\s*(h1?|x|g)\b|spurious drugs?|misbranded drugs?|adulterated drugs?)\b/i,
    rows: [
      {
        rowLabel: 'Orphan Drug',
        rowTone: 'amber',
        cells: ['Rare disease (<2L US / <5/10k)', { text: 'Low profit', sub: '✓ Tax/patent incentives', badge: 'pro' }],
      },
      {
        rowLabel: 'Essential Drugs',
        rowTone: 'emerald',
        cells: ['Priority health needs of majority', { text: 'WHO / NLEM', sub: '✓ Always available', badge: 'pro' }],
      },
      {
        rowLabel: 'Schedule H / H1',
        rowTone: 'cyan',
        cells: ['Rx only (H1: TB, 3rd/4th cephs, psych)', { text: 'Red Rx box', sub: '✗ No OTC sale', badge: 'warn' }],
      },
      {
        rowLabel: 'Schedule X',
        rowTone: 'rose',
        cells: ['Narcotics & habit-forming drugs', { text: '2-yr record', sub: '✗ Strict lock & key', badge: 'con' }],
      },
      {
        rowLabel: 'Schedule G',
        rowTone: 'violet',
        cells: ['Medical supervision required', { text: 'Warning label', sub: '✗ Hormonal/antihistamine', badge: 'warn' }],
      },
    ],
  },
  {
    id: 'release-formulations',
    title: 'Drug Release Formulations Comparison',
    subtitle: 'Controlled, Sustained, Conventional & Enteric-Coated',
    accent: 'cyan',
    headers: ['Formulation', 'Design / Mechanism', 'Clinical Advantage / Note'],
    colWidths: ['25%', '38%', '37%'],
    keywords: /\b(controlled release|sustained release|conventional release|enteric[- ]?coated|enteric coating)\b/i,
    rows: [
      {
        rowLabel: 'Conventional',
        rowTone: 'rose',
        cells: ['Immediate dissolution; sharp peak (Cmax)', { text: 'Peak-trough swing', sub: '✗ More frequent dosing & peak toxicity', badge: 'con' }],
      },
      {
        rowLabel: 'Sustained (SR)',
        rowTone: 'amber',
        cells: ['Drug embedded in layers / matrix over time', 'Slows release; still mild peak fluctuation'],
      },
      {
        rowLabel: 'Controlled (CR)',
        rowTone: 'emerald',
        cells: ['Covered with rate-controlling membrane', { text: 'Steady plasma level', sub: '✓ ↑ Duration, ↓ doses, ↓ acute toxicity', badge: 'pro' }],
      },
      {
        rowLabel: 'Enteric-Coated',
        rowTone: 'cyan',
        cells: ['HCl-resistant membrane coating', { text: 'Dissolves in intestine', sub: '✓ Prevents gastric acid breakdown', badge: 'pro' }],
      },
    ],
  },
  {
    id: 'kinetics-zero-first',
    title: 'Zero-Order vs First-Order Kinetics',
    subtitle: 'Elimination Rate, Half-Life & Clearance',
    accent: 'violet',
    headers: ['Feature', 'First-Order (Linear)', 'Zero-Order (Non-linear)'],
    colWidths: ['26%', '37%', '37%'],
    keywords: /\b(zero[- ]order|first[- ]order|capacity[- ]limited|michaelis[- ]?menten|steady state|half[- ]?life|t1\/2|loading dose|maintenance dose|volume of distribution|clearance)\b/i,
    rows: [
      {
        rowLabel: 'Rate',
        rowTone: 'cyan',
        cells: ['Constant FRACTION / time', 'Constant AMOUNT / time'],
      },
      {
        rowLabel: 't½ & Cl',
        rowTone: 'emerald',
        cells: [{ text: 'Constant', sub: '✓ Independent of dose', badge: 'pro' }, { text: 'Changes', sub: '✗ ↑ Dose → ↑ t½', badge: 'con' }],
      },
      {
        rowLabel: 'Steady State',
        rowTone: 'amber',
        cells: ['4–5 half-lives (fixed)', 'Unpredictable / Toxicity'],
      },
      {
        rowLabel: 'Examples',
        rowTone: 'rose',
        cells: ['Most drugs (Digoxin, Gentamicin)', { text: 'Zero-order:', sub: 'Alcohol, Phenytoin, High-dose Aspirin, Theophylline', badge: 'warn' }],
      },
    ],
  },
  {
    id: 'receptors-signaling',
    title: 'Receptor Families & Second Messengers',
    subtitle: 'GPCRs, Ion Channels & Intracellular Targets',
    accent: 'cyan',
    headers: ['Receptor', 'Mechanism / Pathway', 'Key Examples'],
    colWidths: ['24%', '38%', '38%'],
    keywords: /\b(gpcr|g[- ]protein|adenylyl cyclase|\bcamp\b|\bip3\b|\bdag\b|\bgs\b|\bgi\b|\bgq\b|tyrosine kinase|jak[- ]stat|intracellular receptors?|ionotropic|ligand[- ]gated|spare receptors?|inverse agonist|competitive antagonist|non[- ]competitive antagonist)\b/i,
    rows: [
      {
        rowLabel: 'Gs Coupled',
        rowTone: 'emerald',
        cells: ['↑ Adenylyl cyclase → ↑ cAMP', 'β1, β2, β3, D1, H2, Glucagon'],
      },
      {
        rowLabel: 'Gi Coupled',
        rowTone: 'rose',
        cells: ['↓ Adenylyl cyclase → ↓ cAMP', 'α2, M2, D2, Opioid, GABA-B'],
      },
      {
        rowLabel: 'Gq Coupled',
        rowTone: 'amber',
        cells: ['↑ PLC → ↑ IP3 / DAG → ↑ Ca²⁺', 'α1, M1, M3, H1, AT1, V1'],
      },
      {
        rowLabel: 'RTK / JAK',
        rowTone: 'cyan',
        cells: ['Intrinsic/associated kinase', 'Insulin, EGF (RTK); GH, EPO (JAK)'],
      },
      {
        rowLabel: 'Intracellular',
        rowTone: 'violet',
        cells: ['Gene transcription (slowest)', 'Steroids, Thyroid, Vit D/A'],
      },
    ],
  },
  {
    id: 'antibiotics-moa',
    title: 'Bacteriostatic vs Bactericidal Antibiotics',
    subtitle: 'Mode of Action, Targets & Exceptions',
    accent: 'amber',
    headers: ['Class', 'Key Drugs', 'Target / Clinical Note'],
    colWidths: ['24%', '38%', '38%'],
    keywords: /\b(bacteriostatic|bactericidal|protein synthesis|30s|50s|dna gyrase|topoisomerase|folate|sulfonamide|cotrimoxazole|linezolid|clindamycin|chloramphenicol|erythromycin|macrolide|tetracycline|aminoglycoside)\b/i,
    rows: [
      {
        rowLabel: 'Bacteriostatic',
        rowTone: 'amber',
        cells: [
          { text: 'Tetracycline, Chloramphenicol, Macrolides, Clindamycin, Linezolid, Sulfonamides', badge: 'neutral' },
          { text: '30S / 50S / Folate', sub: '✗ Avoid in neutropenia/endocarditis', badge: 'con' },
        ],
      },
      {
        rowLabel: 'Bactericidal',
        rowTone: 'emerald',
        cells: [
          { text: 'Penicillins, Cephalosporins, Carbapenems, Vancomycin, Aminoglycosides, FQs, Metronidazole, Cotrimoxazole', badge: 'neutral' },
          { text: 'Cell wall / DNA / 30S*', sub: '✓ Preferred in endocarditis/meningitis', badge: 'pro' },
        ],
      },
      {
        rowLabel: '30S vs 50S',
        rowTone: 'cyan',
        cells: [
          '30S: Aminoglycosides (cidal), Tetracyclines',
          { text: '50S: Macrolides, Clindamycin, Linezolid, Chloramphenicol', sub: '✓ Overlap = antagonism', badge: 'warn' },
        ],
      },
    ],
  },
  {
    id: 'beta-lactams',
    title: 'Cell-Wall Inhibitors & Cephalosporins',
    subtitle: 'Spectrum, MRSA/Pseudomonas & Key ADRs',
    accent: 'indigo',
    headers: ['Agent / Gen', 'Spectrum Highlights', 'Key Pearl / ADR'],
    colWidths: ['26%', '40%', '34%'],
    keywords: /\b(penicillin|amoxicillin|piperacillin|cephalosporin|cefazolin|ceftriaxone|cefepime|ceftaroline|carbapenem|imipenem|meropenem|aztreonam|vancomycin|teicoplanin|daptomycin|mrsa|pseudomonas)\b/i,
    rows: [
      {
        rowLabel: '1st–2nd Gen Ceph',
        rowTone: 'slate',
        cells: ['Cefazolin (surgical), Cefuroxime', { text: 'Gram +ve', sub: '✗ No CNS penetration', badge: 'con' }],
      },
      {
        rowLabel: '3rd Gen Ceph',
        rowTone: 'cyan',
        cells: ['Ceftriaxone (biliary), Ceftazidime (Pseudomonas)', { text: 'Good CSF', sub: '✓ Meningitis DOC', badge: 'pro' }],
      },
      {
        rowLabel: '4th / 5th Gen',
        rowTone: 'emerald',
        cells: ['Cefepime (Pseudomonas), Ceftaroline (MRSA)', { text: 'Broadest Ceph', sub: '✓ Ceftaroline hits MRSA', badge: 'pro' }],
      },
      {
        rowLabel: 'Carbapenems',
        rowTone: 'violet',
        cells: ['Meropenem, Imipenem (+Cilastatin), Ertapenem*', { text: 'ESBL DOC', sub: '✗ Imipenem → seizures', badge: 'warn' }],
      },
      {
        rowLabel: 'Vancomycin',
        rowTone: 'rose',
        cells: ['MRSA, C. diff (oral), Enterococcus', { text: 'Red man syn.', sub: '✗ Nephro/ototoxic', badge: 'con' }],
      },
    ],
  },
  {
    id: 'anticoagulants',
    title: 'Anticoagulants Comparison',
    subtitle: 'Mechanism, Monitoring & Antidotes',
    accent: 'rose',
    headers: ['Drug', 'Target & Route', 'Monitor', 'Antidote / Note'],
    colWidths: ['22%', '28%', '20%', '30%'],
    keywords: /\b(anticoagulant|heparin|ufh|lmwh|enoxaparin|fondaparinux|warfarin|dabigatran|rivaroxaban|apixaban|edoxaban|doac|protamine|idarucizumab|andexanet|inr|aptt|hit\b)\b/i,
    rows: [
      {
        rowLabel: 'UFH',
        rowTone: 'rose',
        cells: ['AT-III → IIa = Xa (IV/SC)', 'aPTT', { text: 'Protamine', sub: '✓ Safe in renal failure; ✗ HIT', badge: 'warn' }],
      },
      {
        rowLabel: 'LMWH',
        rowTone: 'cyan',
        cells: ['AT-III → Xa > IIa (SC)', 'None*', { text: 'Protamine (partial)', sub: '✓ Less HIT; ✗ Renal', badge: 'pro' }],
      },
      {
        rowLabel: 'Warfarin',
        rowTone: 'amber',
        cells: ['VKOR → II, VII, IX, X (Oral)', 'PT / INR', { text: 'Vit K + PCC', sub: '✗ Teratogenic (1st trim)', badge: 'con' }],
      },
      {
        rowLabel: 'Dabigatran',
        rowTone: 'violet',
        cells: ['Direct IIa inhibitor (Oral)', 'None', { text: 'Idarucizumab', sub: '✗ 80% renal', badge: 'neutral' }],
      },
      {
        rowLabel: 'Riva / Apixaban',
        rowTone: 'emerald',
        cells: ['Direct Xa inhibitor (Oral)', 'None', { text: 'Andexanet alfa', sub: '✓ Apixaban safest in CKD', badge: 'pro' }],
      },
    ],
  },
  {
    id: 'antiplatelets-thrombolytics',
    title: 'Antiplatelets & Thrombolytics',
    subtitle: 'Receptor Targets & Clinical Pearls',
    accent: 'rose',
    headers: ['Drug / Class', 'Target / Mechanism', 'Key Pearl'],
    colWidths: ['28%', '36%', '36%'],
    keywords: /\b(antiplatelet|aspirin|clopidogrel|prasugrel|ticagrelor|abciximab|tirofiban|eptifibatide|dipyridamole|cilostazol|thrombolytic|fibrinolytic|alteplase|streptokinase|tenecteplase|tranexamic)\b/i,
    rows: [
      {
        rowLabel: 'Aspirin (low)',
        rowTone: 'emerald',
        cells: ['Irreversible COX-1 (↓ TXA2)', { text: '75–150 mg', sub: '✓ Life of platelet (7–10d)', badge: 'pro' }],
      },
      {
        rowLabel: 'P2Y12 Inhibitors',
        rowTone: 'cyan',
        cells: ['Clopidogrel/Prasugrel (irrev), Ticagrelor (rev)', { text: 'CYP2C19*', sub: '✗ Prasugrel CI in prior stroke', badge: 'warn' }],
      },
      {
        rowLabel: 'GP IIb/IIIa',
        rowTone: 'amber',
        cells: ['Abciximab, Eptifibatide, Tirofiban', { text: 'Final pathway', sub: '✗ Thrombocytopenia', badge: 'con' }],
      },
      {
        rowLabel: 'Fibrinolytics',
        rowTone: 'rose',
        cells: ['Alteplase / Tenecteplase (fibrin-specific)', { text: 'Plasminogen→Plasmin', sub: '✓ Tenecteplase = single bolus', badge: 'pro' }],
      },
    ],
  },
  {
    id: 'lipid-lowering',
    title: 'Cholesterol & Lipid-Lowering Agents',
    subtitle: 'Primary Effect, Pros (✓) & Cons (✗)',
    accent: 'emerald',
    headers: ['Drug Class', 'Target / Lipid', 'Pros (✓) & Cons (✗)'],
    colWidths: ['24%', '30%', '46%'],
    keywords: /\b(statins?|atorvastatin|rosuvastatin|simvastatin|pravastatin|ezetimibe|fibrates?|fenofibrate|gemfibrozil|niacin|pcsk9|evolocumab|alirocumab|cholestyramine|bile acid|hyperlipidemia|lipid[- ]lowering)\b/i,
    rows: [
      {
        rowLabel: 'Statins',
        rowTone: 'emerald',
        cells: ['HMG-CoA Reductase (↓↓ LDL)', { text: 'Mortality ↓', sub: '✓ 1st line | ✗ Myopathy, ↑ LFT', badge: 'pro' }],
      },
      {
        rowLabel: 'Ezetimibe',
        rowTone: 'cyan',
        cells: ['NPC1L1 gut block (↓ LDL)', { text: 'Add-on', sub: '✓ Safe | ✗ Modest LDL drop', badge: 'neutral' }],
      },
      {
        rowLabel: 'PCSK9i',
        rowTone: 'violet',
        cells: ['↑ LDL receptor recycling (↓↓↓ LDL)', { text: 'Evolocumab', sub: '✓ Most potent | ✗ Costly SC', badge: 'pro' }],
      },
      {
        rowLabel: 'Fibrates',
        rowTone: 'amber',
        cells: ['PPAR-α (↓↓ TG, ↑ HDL)', { text: 'Fenofibrate', sub: '✓ Pancreatitis risk ↓ | ✗ Gallstones, myopathy w/ statin', badge: 'warn' }],
      },
      {
        rowLabel: 'Niacin / BARs',
        rowTone: 'rose',
        cells: ['↓ VLDL / Bile acid bind', { text: 'Niacin ↑↑ HDL', sub: '✗ Flushing (PGD2), gout, ↑ glucose', badge: 'con' }],
      },
    ],
  },
  {
    id: 'antihypertensives',
    title: 'Antihypertensives: Compelling Picks & ADRs',
    subtitle: 'ACEi, ARBs, CCBs & Vasodilators',
    accent: 'cyan',
    headers: ['Class', 'Best For (✓)', 'Avoid / Key ADR (✗)'],
    colWidths: ['24%', '36%', '40%'],
    keywords: /\b(anti[- ]?hypertensives?|hypertension|ace inhibitors?|\bacei\b|\barbs?\b|\bccbs?\b|enalapril|ramipril|lisinopril|losartan|telmisartan|amlodipine|nifedipine|verapamil|diltiazem|hydralazine|nitroprusside|minoxidil|clonidine|methyldopa)\b/i,
    rows: [
      {
        rowLabel: 'ACEi / ARBs',
        rowTone: 'emerald',
        cells: ['DM nephropathy, HFrEF, Post-MI', { text: '↑ K⁺, Teratogenic', sub: '✗ ACEi: dry cough/angioedema (bradykinin)', badge: 'warn' }],
      },
      {
        rowLabel: 'DHP CCBs',
        rowTone: 'cyan',
        cells: ['Elderly, ISH, Raynaud (Amlodipine)', { text: 'Peripheral edema', sub: '✗ Reflex tachycardia (short-acting)', badge: 'neutral' }],
      },
      {
        rowLabel: 'Non-DHP CCB',
        rowTone: 'amber',
        cells: ['Rate control, Angina (Verapamil/Diltiazem)', { text: 'AV block, HF', sub: '✗ Never combine w/ β-blocker', badge: 'con' }],
      },
      {
        rowLabel: 'Pregnancy HTN',
        rowTone: 'violet',
        cells: ['Labetalol, Nifedipine, Methyldopa, Hydralazine', { text: 'Safe in pregnancy', sub: '✗ ACEi/ARB/Nitroprusside CI', badge: 'pro' }],
      },
    ],
  },
  {
    id: 'beta-blockers',
    title: 'Beta-Blockers Classification',
    subtitle: 'Selectivity, Special Properties & Uses',
    accent: 'indigo',
    headers: ['Group', 'Drugs', 'Key Differentiator'],
    colWidths: ['25%', '35%', '40%'],
    keywords: /\b(beta[- ]?blocker|propranolol|metoprolol|atenolol|esmolol|bisoprolol|carvedilol|labetalol|nebivolol|pindolol|timolol|sotalol)\b/i,
    rows: [
      {
        rowLabel: 'Non-selective',
        rowTone: 'rose',
        cells: ['Propranolol, Timolol, Nadolol', { text: 'Migraine, Tremor', sub: '✗ CI in asthma/COPD', badge: 'con' }],
      },
      {
        rowLabel: 'β1-Selective',
        rowTone: 'cyan',
        cells: ['Metoprolol, Bisoprolol, Atenolol, Esmolol', { text: 'Esmolol = ultra-short', sub: '✓ Safer in mild COPD', badge: 'pro' }],
      },
      {
        rowLabel: 'α1 + β Block',
        rowTone: 'emerald',
        cells: ['Carvedilol, Labetalol', { text: 'HFrEF & HTN crisis', sub: '✓ Carvedilol antioxidant', badge: 'pro' }],
      },
      {
        rowLabel: 'NO / ISA',
        rowTone: 'violet',
        cells: ['Nebivolol (NO ↑), Pindolol (ISA)', { text: 'Nebivolol = most β1', sub: '✓ Less bradycardia w/ ISA', badge: 'neutral' }],
      },
    ],
  },
  {
    id: 'diuretics',
    title: 'Diuretics: Site, Electrolytes & ADRs',
    subtitle: 'Loop, Thiazide, K⁺-Sparing & CA Inhibitors',
    accent: 'cyan',
    headers: ['Class', 'Site & Target', 'Ca²⁺ / K⁺', 'Key ADR / Use'],
    colWidths: ['22%', '28%', '20%', '30%'],
    keywords: /\b(diuretics?|thiazides?|metolazone|furosemide|torsemide|bumetanide|ethacrynic|hydrochlorothiazide|chlorthalidone|indapamide|spironolactone|eplerenone|amiloride|triamterene|acetazolamide|mannitol)\b/i,
    rows: [
      {
        rowLabel: 'CA Inhibitor',
        rowTone: 'slate',
        cells: ['PCT (CA)', '↓ K⁺', { text: 'Metabolic acidosis', sub: '✓ Glaucoma, Mountain sickness', badge: 'neutral' }],
      },
      {
        rowLabel: 'Loop (Furosemide)',
        rowTone: 'rose',
        cells: ['TAL (NKCC2)', '↓ K⁺, ↓ Ca²⁺', { text: 'Ototoxicity, Sulfa*', sub: '✗ Ethacrynic acid = non-sulfa', badge: 'warn' }],
      },
      {
        rowLabel: 'Thiazides',
        rowTone: 'emerald',
        cells: ['DCT (NCC)', '↓ K⁺, ↑ Ca²⁺', { text: 'HyperGLUC', sub: '✓ Ca²⁺ stones, Osteoporosis', badge: 'pro' }],
      },
      {
        rowLabel: 'K⁺-Sparing',
        rowTone: 'violet',
        cells: ['CD (ENaC / Aldo)', '↑ K⁺', { text: 'Gynecomastia', sub: '✓ Eplerenone spares AR', badge: 'warn' }],
      },
      {
        rowLabel: 'Osmotic (Mannitol)',
        rowTone: 'amber',
        cells: ['PCT / Loop', 'Pulm edema', { text: '↓ ICP / IOP', sub: '✗ CI in anuria, HF', badge: 'con' }],
      },
    ],
  },
  {
    id: 'antiarrhythmics',
    title: 'Antiarrhythmics (Vaughan Williams)',
    subtitle: 'Classes I–IV, ECG Effects & Toxicities',
    accent: 'violet',
    headers: ['Class', 'Drugs', 'Channel / ECG', 'Key Toxicity / Use'],
    colWidths: ['18%', '28%', '24%', '30%'],
    keywords: /\b(antiarrhythmic|quinidine|procainamide|lidocaine|flecainide|amiodarone|sotalol|ibutilide|adenosine|torsades|qt prolongation|vaughan williams)\b/i,
    rows: [
      {
        rowLabel: 'Class IA',
        rowTone: 'amber',
        cells: ['Quinidine, Procainamide', 'Na⁺ block; ↑ APD/QT', { text: 'Torsades / SLE', sub: '✗ Cinchonism (Quinidine)', badge: 'con' }],
      },
      {
        rowLabel: 'Class IB',
        rowTone: 'emerald',
        cells: ['Lidocaine, Mexiletine', 'Na⁺ block; ↓ APD', { text: 'Post-MI VT', sub: '✓ Targets ischemic tissue', badge: 'pro' }],
      },
      {
        rowLabel: 'Class IC',
        rowTone: 'rose',
        cells: ['Flecainide, Propafenone', 'Strong Na⁺; ↔ APD', { text: 'Use-dependent', sub: '✗ CI in structural heart dz', badge: 'con' }],
      },
      {
        rowLabel: 'Class III',
        rowTone: 'cyan',
        cells: ['Amiodarone, Sotalol, Ibutilide', 'K⁺ block; ↑↑ QT', { text: 'Amiodarone:', sub: '✗ Thyroid, lung, cornea, liver', badge: 'warn' }],
      },
      {
        rowLabel: 'Class IV / Misc',
        rowTone: 'violet',
        cells: ['Verapamil, Adenosine, Mg²⁺', '↑ PR interval', { text: 'Adenosine = PSVT', sub: '✓ MgSO4 = Torsades DOC', badge: 'pro' }],
      },
    ],
  },
  {
    id: 'heart-failure-angina',
    title: 'Heart Failure & Antianginal Therapy',
    subtitle: 'Mortality-Reducing vs Symptomatic Drugs',
    accent: 'rose',
    headers: ['Drug', 'Mechanism', 'Mortality ↓ & Key Pearl'],
    colWidths: ['25%', '35%', '40%'],
    keywords: /\b(heart failure|hfref|sacubitril|valsartan|arni|digoxin|nitrate|nitroglycerin|isosorbide|ranolazine|trimetazidine|nesiritide|milrinone|levosimendan)\b/i,
    rows: [
      {
        rowLabel: 'ARNI (Sacubitril)',
        rowTone: 'emerald',
        cells: ['Neprilysin + ARB (↑ BNP)', { text: 'Mortality ↓', sub: '✓ 36h washout after ACEi', badge: 'pro' }],
      },
      {
        rowLabel: 'SGLT2i + MRA + βB',
        rowTone: 'cyan',
        cells: ['4-pillar GDMT for HFrEF', { text: 'Mortality ↓', sub: '✓ Dapagliflozin/Empagliflozin', badge: 'pro' }],
      },
      {
        rowLabel: 'Digoxin',
        rowTone: 'amber',
        cells: ['Na⁺/K⁺-ATPase block (+inotropy, ↑ vagal)', { text: 'Symptomatic only', sub: '✗ ↓ K⁺ worsens toxicity (yellow halo)', badge: 'warn' }],
      },
      {
        rowLabel: 'Nitrates / Ranolazine',
        rowTone: 'violet',
        cells: ['↓ Preload (venodilator) / Late Na⁺', { text: 'Angina relief', sub: '✗ Tolerance (8h nitrate-free)', badge: 'neutral' }],
      },
    ],
  },
  {
    id: 'cholinergics',
    title: 'Cholinergics, Anticholinergics & OP Poisoning',
    subtitle: 'Muscarinic/Nicotinic Drugs & Antidotes',
    accent: 'emerald',
    headers: ['Drug / Group', 'Mechanism / Target', 'Clinical Use / Antidote'],
    colWidths: ['26%', '36%', '38%'],
    keywords: /\b(cholinergic|muscarinic|nicotinic|acetylcholine|pilocarpine|bethanechol|neostigmine|physostigmine|edrophonium|pyridostigmine|organophosphate|atropine|pralidoxime|scopolamine|glycopyrrolate|myasthenia)\b/i,
    rows: [
      {
        rowLabel: 'Direct Agonists',
        rowTone: 'cyan',
        cells: ['Bethanechol (M3), Pilocarpine', 'Post-op ileus, Glaucoma, Sjögren'],
      },
      {
        rowLabel: 'AChE Inhibitors',
        rowTone: 'emerald',
        cells: ['Physostigmine (BBB+), Neostigmine (BBB-)', { text: 'MG = Pyridostigmine', sub: '✓ Physostigmine = Atropine antidote', badge: 'pro' }],
      },
      {
        rowLabel: 'OP Poisoning',
        rowTone: 'rose',
        cells: ['Irreversible AChE phosphorylation', { text: 'Atropine + 2-PAM', sub: '✗ Aging prevents 2-PAM', badge: 'warn' }],
      },
      {
        rowLabel: 'Anticholinergics',
        rowTone: 'amber',
        cells: ['Atropine, Glycopyrrolate (BBB-), Scopolamine', 'Bradycardia, Motion sickness, COPD (Tiotropium)'],
      },
    ],
  },
  {
    id: 'sympathomimetics',
    title: 'Sympathomimetics & Catecholamines',
    subtitle: 'Receptor Selectivity & Hemodynamic Effects',
    accent: 'amber',
    headers: ['Drug', 'Receptors', 'BP / HR Effect & DOC'],
    colWidths: ['24%', '28%', '48%'],
    keywords: /\b(sympathomimetics?|adrenaline|epinephrine|noradrenaline|norepinephrine|dobutamine|isoprenaline|isoproterenol|phenylephrine|prazosin|tamsulosin|pheochromocytoma|vasomotor reversal|re-reversal of dale)\b/i,
    rows: [
      {
        rowLabel: 'Epinephrine',
        rowTone: 'rose',
        cells: ['α1, α2, β1, β2', { text: 'Anaphylaxis DOC', sub: '✓ Vasomotor reversal of Dale w/ α-block', badge: 'pro' }],
      },
      {
        rowLabel: 'Norepinephrine',
        rowTone: 'amber',
        cells: ['α1 > α2 > β1 (no β2)', { text: 'Septic shock DOC', sub: '✓ ↑↑ MAP, reflex ↓ HR', badge: 'pro' }],
      },
      {
        rowLabel: 'Dopamine',
        rowTone: 'cyan',
        cells: ['D1 (low) → β1 → α1 (high)', 'Dose-dependent renal → inotrope → pressor'],
      },
      {
        rowLabel: 'Dobutamine',
        rowTone: 'emerald',
        cells: ['β1 > β2 (selective)', { text: 'Cardiogenic shock', sub: '✓ ↑ CO with minimal HR/PVR spike', badge: 'pro' }],
      },
      {
        rowLabel: 'α-Blockers',
        rowTone: 'violet',
        cells: ['Prazosin (α1), Tamsulosin (α1A)', { text: 'BPH / Pheo', sub: '✗ 1st-dose hypotension; Floppy iris', badge: 'warn' }],
      },
    ],
  },
  {
    id: 'antiepileptics',
    title: 'Antiepileptic Drugs (AEDs) & Choices',
    subtitle: 'Drug of Choice, Mechanism & Key Toxicities',
    accent: 'indigo',
    headers: ['Seizure Type', 'Drug of Choice', 'Key ADR / CYP Note'],
    colWidths: ['26%', '34%', '40%'],
    keywords: /\b(antiepileptic|seizure|epilepsy|phenytoin|valproate|carbamazepine|oxcarbazepine|lamotrigine|levetiracetam|ethosuximide|topiramate|vigabatrin|gabapentin|pregabalin|status epilepticus)\b/i,
    rows: [
      {
        rowLabel: 'GTCS / Broad',
        rowTone: 'emerald',
        cells: ['Valproate (Levetiracetam in preg)', { text: 'CYP Inhibitor', sub: '✗ Teratogenic (NTD), PCOS, pancreatitis', badge: 'con' }],
      },
      {
        rowLabel: 'Focal / Trigeminal',
        rowTone: 'cyan',
        cells: ['Carbamazepine / Oxcarbazepine', { text: 'CYP Inducer', sub: '✗ SIADH, SJS (HLA-B*1502)', badge: 'warn' }],
      },
      {
        rowLabel: 'Absence',
        rowTone: 'violet',
        cells: ['Ethosuximide (T-type Ca²⁺)', { text: 'Valproate if GTCS+', sub: '✓ Minimal sedation', badge: 'pro' }],
      },
      {
        rowLabel: 'Status / Infantile',
        rowTone: 'rose',
        cells: ['Lorazepam IV → Fosphenytoin / Levetiracetam', { text: 'West syn = ACTH', sub: '✓ Vigabatrin for Tuberous Sclerosis', badge: 'pro' }],
      },
      {
        rowLabel: 'Phenytoin',
        rowTone: 'amber',
        cells: ['Zero-order kinetics; Na⁺ block', { text: 'CYP Inducer', sub: '✗ Gum hyperplasia, hirsutism, ataxia', badge: 'con' }],
      },
    ],
  },
  {
    id: 'antipsychotics-lithium',
    title: 'Antipsychotics & Mood Stabilizers',
    subtitle: 'Typical vs Atypical & Lithium Toxicity',
    accent: 'violet',
    headers: ['Drug / Class', 'Receptor / Action', 'Pros (✓) & Cons (✗)'],
    colWidths: ['25%', '33%', '42%'],
    keywords: /\b(antipsychotic|haloperidol|chlorpromazine|clozapine|olanzapine|risperidone|quetiapine|aripiprazole|ziprasidone|lithium|neuroleptic|tardive|akathisia|extrapyramidal)\b/i,
    rows: [
      {
        rowLabel: 'Typical (Haloperidol)',
        rowTone: 'rose',
        cells: ['Potent D2 blockade', { text: 'High EPS & NMS', sub: '✓ Low metabolic; ✗ Tardive dyskinesia', badge: 'con' }],
      },
      {
        rowLabel: 'Clozapine',
        rowTone: 'emerald',
        cells: ['D4 / 5-HT2A > D2', { text: 'Resistant Schiz DOC', sub: '✓ ↓ Suicide | ✗ Agranulocytosis, myocarditis', badge: 'warn' }],
      },
      {
        rowLabel: 'Risperidone / Olanz',
        rowTone: 'amber',
        cells: ['5-HT2A + D2 antagonist', { text: 'Risp: ↑↑ Prolactin', sub: '✗ Olanzapine: max weight gain/DM', badge: 'con' }],
      },
      {
        rowLabel: 'Aripiprazole',
        rowTone: 'cyan',
        cells: ['D2 partial agonist', { text: 'Weight-neutral', sub: '✓ Lowest prolactin/metabolic risk', badge: 'pro' }],
      },
      {
        rowLabel: 'Lithium',
        rowTone: 'indigo',
        cells: ['Narrow TI (0.6–1.2 mEq/L)', { text: 'Bipolar prophylaxis', sub: '✗ Nephrogenic DI, Ebstein anomaly, ↓ thyroid', badge: 'warn' }],
      },
    ],
  },
  {
    id: 'antidepressants',
    title: 'Antidepressants Comparison',
    subtitle: 'SSRIs, SNRIs, TCAs, MAOIs & Atypicals',
    accent: 'cyan',
    headers: ['Class / Drug', 'Mechanism', 'Key Pearl / ADR'],
    colWidths: ['25%', '33%', '42%'],
    keywords: /\b(antidepressant|ssri|fluoxetine|sertraline|paroxetine|escitalopram|citalopram|snri|venlafaxine|duloxetine|tca|amitriptyline|imipramine|maoi|bupropion|mirtazapine|trazodone|serotonin syndrome)\b/i,
    rows: [
      {
        rowLabel: 'SSRIs',
        rowTone: 'emerald',
        cells: ['5-HT reuptake block', { text: '1st line MDD/OCD', sub: '✓ Safe in OD | ✗ Sexual dysfunction, SIADH', badge: 'pro' }],
      },
      {
        rowLabel: 'SNRIs',
        rowTone: 'cyan',
        cells: ['5-HT + NE reuptake block', { text: 'Duloxetine: pain', sub: '✓ Neuropathy/Fibromyalgia | ✗ ↑ BP (Venlafaxine)', badge: 'neutral' }],
      },
      {
        rowLabel: 'TCAs',
        rowTone: 'rose',
        cells: ['5-HT/NE + α1/M1/H1 block', { text: '3 Cs in OD', sub: '✗ Cardiotoxicity (NaHCO3 antidote), convulsions', badge: 'con' }],
      },
      {
        rowLabel: 'Bupropion / Mirtaz',
        rowTone: 'violet',
        cells: ['DA/NE (Bupropion) | α2 block (Mirtaz)', { text: 'No sexual ADR', sub: '✓ Smoking cessation | ✗ Seizures (Bupropion)', badge: 'warn' }],
      },
    ],
  },
  {
    id: 'opioids-nsaids',
    title: 'Opioids & NSAIDs Comparison',
    subtitle: 'Receptors, Antagonists & COX Selectivity',
    accent: 'amber',
    headers: ['Drug / Group', 'Receptor / Action', 'Key Clinical Pearl'],
    colWidths: ['25%', '35%', '40%'],
    keywords: /\b(opioids?|morphine|fentanyl|codeine|tramadol|methadone|buprenorphine|naloxone|naltrexone|loperamide|nsaids?|ibuprofen|indomethacin|diclofenac|celecoxib|etoricoxib|paracetamol|acetaminophen|n-acetylcysteine)\b/i,
    rows: [
      {
        rowLabel: 'Full μ-Agonists',
        rowTone: 'rose',
        cells: ['Morphine, Fentanyl, Methadone', { text: 'No tolerance to miosis/constipation', sub: '✓ Methadone = maintenance; ✗ Resp depression', badge: 'warn' }],
      },
      {
        rowLabel: 'Mixed / Antagonist',
        rowTone: 'emerald',
        cells: ['Buprenorphine (partial μ), Naloxone (IV)', { text: 'Naloxone = OD DOC', sub: '✓ Naltrexone = relapse prevention', badge: 'pro' }],
      },
      {
        rowLabel: 'NSAIDs (COX-1/2)',
        rowTone: 'amber',
        cells: ['Indomethacin, Ibuprofen, Ketorolac', { text: '↓ PGs', sub: '✗ GI ulcer, AKI, Reye syn (Aspirin)', badge: 'con' }],
      },
      {
        rowLabel: 'COX-2 / PCM',
        rowTone: 'cyan',
        cells: ['Celecoxib (CV risk) | Paracetamol (CNS COX)', { text: 'PCM OD = NAC', sub: '✓ PCM = safe in ulcer/pregnancy', badge: 'pro' }],
      },
    ],
  },
  {
    id: 'anesthetics',
    title: 'General & Local Anesthetics',
    subtitle: 'MAC, Blood-Gas Partition & IV Induction',
    accent: 'indigo',
    headers: ['Agent', 'Key PK / Parameter', 'Pros (✓) & Cons (✗)'],
    colWidths: ['24%', '34%', '42%'],
    keywords: /\b(anesthetic|anaesthetic|halothane|isoflurane|sevoflurane|desflurane|nitrous oxide|propofol|ketamine|etomidate|thiopentone|lidocaine|bupivacaine|ropivacaine|mac\b|malignant hyperthermia|dantrolene)\b/i,
    rows: [
      {
        rowLabel: 'Sevo / Desflurane',
        rowTone: 'emerald',
        cells: ['Low blood:gas = FAST induction', { text: 'Sevo = pediatric DOC', sub: '✓ Non-pungent | ✗ Desflurane airway irritant', badge: 'pro' }],
      },
      {
        rowLabel: 'Propofol',
        rowTone: 'cyan',
        cells: ['GABAA potentiation (rapid recovery)', { text: 'Antiemetic', sub: '✓ Day-care DOC | ✗ ↓ BP, PRIS', badge: 'pro' }],
      },
      {
        rowLabel: 'Ketamine',
        rowTone: 'amber',
        cells: ['NMDA block (dissociative)', { text: '↑ BP, Bronchodilator', sub: '✓ Shock/Asthma | ✗ Emergence hallucinations', badge: 'warn' }],
      },
      {
        rowLabel: 'Etomidate',
        rowTone: 'violet',
        cells: ['Cardiostable IV induction', { text: 'Best for CAD/shock', sub: '✗ Adrenal suppression (11β-OH)', badge: 'warn' }],
      },
      {
        rowLabel: 'Local Anesthetics',
        rowTone: 'rose',
        cells: ['Amides (2 i’s: Lidocaine, Bupivacaine) vs Esters', { text: 'Bupivacaine cardiotoxic', sub: '✓ Lipid emulsion antidote', badge: 'con' }],
      },
    ],
  },
  {
    id: 'diabetes-drugs',
    title: 'Diabetes: Insulins & Antidiabetic Drugs',
    subtitle: 'Weight, Hypoglycemia & Cardiorenal Benefit',
    accent: 'emerald',
    headers: ['Class / Drug', 'Mechanism', 'Pros (✓) & Cons (✗)'],
    colWidths: ['25%', '33%', '42%'],
    keywords: /\b(insulin|lispro|aspart|glargine|degludec|metformin|sulfonylurea|glimepiride|gliclazide|pioglitazone|sitagliptin|linagliptin|liraglutide|semaglutide|empagliflozin|dapagliflozin|canagliflozin|sglt2|glp-1)\b/i,
    rows: [
      {
        rowLabel: 'Metformin',
        rowTone: 'emerald',
        cells: ['↑ AMPK; ↓ hepatic gluconeogenesis', { text: '1st line T2DM', sub: '✓ Weight-neutral, no hypo | ✗ Lactic acidosis (eGFR<30)', badge: 'pro' }],
      },
      {
        rowLabel: 'SGLT2i',
        rowTone: 'cyan',
        cells: ['Block PCT glucose reabsorption', { text: 'Cardiorenal ↓', sub: '✓ HFrEF & CKD | ✗ Euglycemic DKA, UTI', badge: 'pro' }],
      },
      {
        rowLabel: 'GLP-1 RA',
        rowTone: 'violet',
        cells: ['Glucose-dep insulin ↑, ↓ glucagon', { text: '↓↓ Weight & MACE', sub: '✓ Semaglutide | ✗ GI nausea, MTC risk', badge: 'pro' }],
      },
      {
        rowLabel: 'SU / TZD',
        rowTone: 'rose',
        cells: ['K-ATP block (SU) / PPAR-γ (Pioglitazone)', { text: 'Cheap & potent', sub: '✗ Weight gain, Hypoglycemia (SU), HF/Edema (TZD)', badge: 'con' }],
      },
      {
        rowLabel: 'Insulins',
        rowTone: 'amber',
        cells: ['Rapid (Lispro/Aspart) vs Peakless Basal (Glargine)', { text: 'Degludec >40h', sub: '✓ Regular IV in DKA', badge: 'neutral' }],
      },
    ],
  },
  {
    id: 'thyroid-steroids',
    title: 'Thyroid Drugs & Corticosteroids',
    subtitle: 'Trimester Rules, Potency & Mineralocorticoid',
    accent: 'amber',
    headers: ['Drug / Group', 'Mechanism / Potency', 'Key Clinical Rule'],
    colWidths: ['25%', '35%', '40%'],
    keywords: /\b(thyroid|propylthiouracil|ptu|methimazole|carbimazole|levothyroxine|lugol|corticosteroid|hydrocortisone|prednisolone|methylprednisolone|dexamethasone|fludrocortisone|cushing|addison)\b/i,
    rows: [
      {
        rowLabel: 'PTU',
        rowTone: 'rose',
        cells: ['TPO block + ↓ T4→T3 peripheral', { text: '1st Trimester & Storm', sub: '✗ Hepatotoxicity', badge: 'warn' }],
      },
      {
        rowLabel: 'Methimazole',
        rowTone: 'emerald',
        cells: ['TPO block only (longer t½)', { text: '2nd/3rd Trim & Non-preg', sub: '✗ Aplasia cutis in 1st trim', badge: 'pro' }],
      },
      {
        rowLabel: 'Glucocorticoids',
        rowTone: 'cyan',
        cells: ['Hydrocort (1x) < Pred (4x) < Dexa (25–30x)', { text: 'Dexa = 0 Na⁺ retention', sub: '✓ Fetal lung maturity (Betameth/Dexa)', badge: 'pro' }],
      },
      {
        rowLabel: 'Fludrocortisone',
        rowTone: 'violet',
        cells: ['Highest mineralocorticoid (125x)', 'Primary adrenal insufficiency (Addison)'],
      },
    ],
  },
  {
    id: 'git-drugs',
    title: 'GIT: Acid-Peptic, Antiemetics & Motility',
    subtitle: 'PPIs, H2 Blockers, 5-HT3 & Pro-kinetics',
    accent: 'cyan',
    headers: ['Class / Drug', 'Target / Mechanism', 'Key Pearl / ADR'],
    colWidths: ['25%', '35%', '40%'],
    keywords: /\b(omeprazole|pantoprazole|rabeprazole|ppi|proton pump|ranitidine|famotidine|sucralfate|misoprostol|ondansetron|metoclopramide|domperidone|aprepitant|octreotide|loperamide|laxative|lactulose)\b/i,
    rows: [
      {
        rowLabel: 'PPIs',
        rowTone: 'emerald',
        cells: ['Irreversible H⁺/K⁺-ATPase block', { text: 'Give 30m pre-meal', sub: '✗ ↓ Mg²⁺, C. diff, B12, CYP2C19 (Omeprazole)', badge: 'pro' }],
      },
      {
        rowLabel: 'Sucralfate / Miso',
        rowTone: 'amber',
        cells: ['Ulcer coat (needs acid) / PGE1 analog', { text: 'Misoprostol:', sub: '✓ NSAID ulcer | ✗ Abortifacient', badge: 'warn' }],
      },
      {
        rowLabel: 'Ondansetron / NK1',
        rowTone: 'cyan',
        cells: ['5-HT3 block / Aprepitant (NK1)', { text: 'CINV DOC', sub: '✗ QT prolongation (Ondansetron)', badge: 'pro' }],
      },
      {
        rowLabel: 'Metoclo / Domper',
        rowTone: 'violet',
        cells: ['D2 block (+5-HT4 agonist in Metoclo)', { text: 'Domperidone BBB-', sub: '✓ Safe in Parkinsonism; ✗ EPS w/ Metoclo', badge: 'warn' }],
      },
    ],
  },
  {
    id: 'respiratory-asthma',
    title: 'Bronchodilators & Asthma / COPD',
    subtitle: 'Relievers, Controllers & Biologics',
    accent: 'cyan',
    headers: ['Class / Drug', 'Mechanism', 'Role & Key ADR'],
    colWidths: ['25%', '35%', '40%'],
    keywords: /\b(asthma|copd|bronchodilator|salbutamol|formoterol|salmeterol|tiotropium|ipratropium|budesonide|fluticasone|montelukast|zileuton|theophylline|omalizumab|mepolizumab|roflumilast)\b/i,
    rows: [
      {
        rowLabel: 'SABA / LABA',
        rowTone: 'emerald',
        cells: ['Salbutamol (relief) / Formoterol (fast+long)', { text: 'ICS-Formoterol', sub: '✓ MART preferred | ✗ Tremor, ↓ K⁺', badge: 'pro' }],
      },
      {
        rowLabel: 'LAMA / SAMA',
        rowTone: 'cyan',
        cells: ['Tiotropium / Ipratropium (M3 block)', { text: 'COPD 1st line', sub: '✓ Minimal systemic absorption', badge: 'pro' }],
      },
      {
        rowLabel: 'ICS / LTRA',
        rowTone: 'amber',
        cells: ['Budesonide / Montelukast (CysLT1)', { text: 'Aspirin-asthma', sub: '✗ Oral thrush (rinse mouth after ICS)', badge: 'warn' }],
      },
      {
        rowLabel: 'Biologics',
        rowTone: 'violet',
        cells: ['Omalizumab (IgE), Mepolizumab (IL-5)', 'Severe allergic / eosinophilic asthma'],
      },
    ],
  },
  {
    id: 'anti-tb-leprosy',
    title: 'Anti-TB & Anti-Leprosy Drugs',
    subtitle: 'Mechanism, Target Phase & Signature ADRs',
    accent: 'rose',
    headers: ['Drug', 'Mechanism / Role', 'Signature ADR / Pearl'],
    colWidths: ['22%', '36%', '42%'],
    keywords: /\b(tuberculosis|anti[- ]?tb|isoniazid|rifampicin|rifabutin|pyrazinamide|ethambutol|streptomycin|bedaquiline|delamanid|leprosy|dapsone|clofazimine|mdr[- ]?tb)\b/i,
    rows: [
      {
        rowLabel: 'Isoniazid (H)',
        rowTone: 'amber',
        cells: ['Mycolic acid block (KatG)', { text: 'Neuropathy (B6)', sub: '✗ CYP Inhibitor, Hepatotoxic, SLE', badge: 'warn' }],
      },
      {
        rowLabel: 'Rifampicin (R)',
        rowTone: 'rose',
        cells: ['RNA Pol block (fastest sterilizer)', { text: 'Potent CYP Inducer', sub: '✗ Orange secretions, flu-like syn', badge: 'warn' }],
      },
      {
        rowLabel: 'Pyrazinamide (Z)',
        rowTone: 'cyan',
        cells: ['Acidic/intracellular sterilizer', { text: 'Most hepatotoxic', sub: '✗ Hyperuricemia / Gout', badge: 'con' }],
      },
      {
        rowLabel: 'Ethambutol (E)',
        rowTone: 'emerald',
        cells: ['Arabinosyl transferase (Bacteriostatic)', { text: 'Optic neuritis', sub: '✓ Red-green color blindness (reversible)', badge: 'neutral' }],
      },
      {
        rowLabel: 'MDR-TB / Leprosy',
        rowTone: 'violet',
        cells: ['Bedaquiline (ATP synth), Dapsone, Clofazimine', { text: 'Bedaq = ↑ QT', sub: '✗ Dapsone: hemolysis in G6PD; Clofaz: skin tint', badge: 'warn' }],
      },
    ],
  },
  {
    id: 'antivirals-hiv',
    title: 'Antivirals & Antiretrovirals (HIV)',
    subtitle: 'ART Backbone, Herpes, Influenza & Hepatitis',
    accent: 'violet',
    headers: ['Class / Drug', 'Target / Regimen', 'Key Pearl / ADR'],
    colWidths: ['25%', '35%', '40%'],
    keywords: /\b(antiviral|antiretroviral|hiv|tenofovir|emtricitabine|lamivudine|abacavir|zidovudine|efavirenz|dolutegravir|ritonavir|acyclovir|ganciclovir|oseltamivir|remdesivir|sofosbuvir)\b/i,
    rows: [
      {
        rowLabel: '1st-Line HIV (TLD)',
        rowTone: 'emerald',
        cells: ['Tenofovir + Lamivudine + Dolutegravir', { text: 'INSTI backbone', sub: '✓ High barrier | ✗ TDF: renal/bone', badge: 'pro' }],
      },
      {
        rowLabel: 'NRTI Toxicities',
        rowTone: 'rose',
        cells: ['Zidovudine (anemia), Abacavir (HLA-B*5701)', { text: 'Mitochondrial tox', sub: '✗ Lactic acidosis', badge: 'con' }],
      },
      {
        rowLabel: 'Herpes / CMV',
        rowTone: 'cyan',
        cells: ['Acyclovir (HSV/VZV) | Ganciclovir (CMV)', { text: 'Viral TK activation', sub: '✗ Ganciclovir: myelosuppression', badge: 'warn' }],
      },
      {
        rowLabel: 'Flu / HCV',
        rowTone: 'amber',
        cells: ['Oseltamivir (NA) | Sofosbuvir (NS5B)', { text: 'HCV cure >95%', sub: '✓ Ribavirin = teratogenic + hemolytic anemia', badge: 'pro' }],
      },
    ],
  },
  {
    id: 'antifungals',
    title: 'Antifungals Comparison',
    subtitle: 'Polyenes, Azoles, Echinocandins & Spectrum',
    accent: 'amber',
    headers: ['Class / Drug', 'Target & Spectrum', 'Key ADR / Pearl'],
    colWidths: ['25%', '37%', '38%'],
    keywords: /\b(antifungal|amphotericin|nystatin|fluconazole|itraconazole|voriconazole|posaconazole|caspofungin|micafungin|flucytosine|terbinafine|griseofulvin|candida|aspergillus|mucor)\b/i,
    rows: [
      {
        rowLabel: 'Amphotericin B',
        rowTone: 'rose',
        cells: ['Ergosterol pores (Broadest + Mucor)', { text: 'Liposomal = safer', sub: '✗ Nephrotoxic, ↓ K⁺, ↓ Mg²⁺, rigors', badge: 'con' }],
      },
      {
        rowLabel: 'Azoles',
        rowTone: 'cyan',
        cells: ['14α-demethylase; Voriconazole (Aspergillus)', { text: 'CYP Inhibitors', sub: '✓ Fluconazole: CSF+ | ✗ Voriconazole: visual', badge: 'pro' }],
      },
      {
        rowLabel: 'Echinocandins',
        rowTone: 'emerald',
        cells: ['β-(1,3)-D-glucan (Candida, Aspergillus)', { text: 'Caspofungin', sub: '✓ Very safe; ✗ No CSF, misses Cryptococcus', badge: 'pro' }],
      },
      {
        rowLabel: 'Terbinafine / Griseo',
        rowTone: 'amber',
        cells: ['Squalene epoxidase (Dermatophytes)', { text: 'Oral onychomycosis', sub: '✓ Terbinafine DOC', badge: 'pro' }],
      },
    ],
  },
  {
    id: 'antimalarials-parasites',
    title: 'Antimalarials & Antihelminthics',
    subtitle: 'Malaria Radical Cure, Resistance & Worms',
    accent: 'emerald',
    headers: ['Drug', 'Indication / DOC', 'Key Pearl / CI'],
    colWidths: ['24%', '36%', '40%'],
    keywords: /\b(malaria|chloroquine|artemisinin|artesunate|artemether|primaquine|mefloquine|quinine|albendazole|mebendazole|ivermectin|praziquantel|diethylcarbamazine|dec\b|metronidazole)\b/i,
    rows: [
      {
        rowLabel: 'ACT / Artesunate',
        rowTone: 'emerald',
        cells: ['Severe & P. falciparum malaria DOC', { text: 'Fastest clearance', sub: '✓ Safe in all trimesters (IV Artesunate)', badge: 'pro' }],
      },
      {
        rowLabel: 'Chloroquine / Prima',
        rowTone: 'amber',
        cells: ['CQ (P. vivax) + Primaquine (hypnozoites)', { text: '14d radical cure', sub: '✗ Primaquine CI in G6PD & pregnancy', badge: 'warn' }],
      },
      {
        rowLabel: 'Albendazole',
        rowTone: 'cyan',
        cells: ['Nematodes, Neurocysticercosis, Hydatid', { text: 'Give w/ fatty meal', sub: '✓ Steroids + Albendazole in NCC', badge: 'pro' }],
      },
      {
        rowLabel: 'Ivermectin / Prazi',
        rowTone: 'violet',
        cells: ['Ivermectin (Strongyloides/Scabies); Prazi (Trematodes)', 'DEC = Filariasis DOC'],
      },
    ],
  },
  {
    id: 'chemotherapy-antidotes',
    title: 'Anticancer Toxicities & Poisoning Antidotes',
    subtitle: 'Signature Organ Toxicities & Specific Antidotes',
    accent: 'rose',
    headers: ['Drug / Toxin', 'Signature Toxicity', 'Specific Antidote'],
    colWidths: ['28%', '36%', '36%'],
    keywords: /\b(chemotherapy|anticancer|cisplatin|carboplatin|doxorubicin|bleomycin|vincristine|vinblastine|paclitaxel|cyclophosphamide|ifosfamide|methotrexate|5-fu|imatinib|rituximab|trastuzumab|antidote|chelator|dimercaprol|edta|penicillamine|deferoxamine|flumazenil)\b/i,
    rows: [
      {
        rowLabel: 'Cyclophosphamide',
        rowTone: 'amber',
        cells: ['Hemorrhagic cystitis (Acrolein)', { text: 'Mesna', sub: '✓ Hydrate well', badge: 'pro' }],
      },
      {
        rowLabel: 'Doxorubicin',
        rowTone: 'rose',
        cells: ['Dilated cardiomyopathy (free radicals)', { text: 'Dexrazoxane', sub: '✗ Limit cumulative dose', badge: 'warn' }],
      },
      {
        rowLabel: 'Cisplatin / MTX',
        rowTone: 'cyan',
        cells: ['Nephro/ototoxic (Cis) | Myelosuppression (MTX)', { text: 'Amifostine / Leucovorin', sub: '✓ Saline diuresis for Cisplatin', badge: 'pro' }],
      },
      {
        rowLabel: 'Bleomycin / Vinca',
        rowTone: 'violet',
        cells: ['Pulmonary fibrosis (Bleo) | Neuropathy (Vincristine)', { text: 'Marrow-sparing', sub: '✗ Never give Vincristine intrathecally', badge: 'con' }],
      },
      {
        rowLabel: 'Targeted (mAb/TKI)',
        rowTone: 'emerald',
        cells: ['Imatinib (BCR-ABL), Trastuzumab (HER2)', { text: 'Trastuzumab = cardiotoxic', sub: '✓ Rituximab = CD20', badge: 'neutral' }],
      },
    ],
  },
  {
    id: 'antihistamines-h1',
    title: 'Antihistaminics (H1 Blockers): 1st vs 2nd Gen',
    subtitle: 'BBB Crossing, Receptor Selectivity & Clinical Uses',
    accent: 'cyan',
    headers: ['Feature', 'First Generation', 'Second Generation'],
    colWidths: ['22%', '39%', '39%'],
    keywords: /\b(h1 blockers?|antihistamin(?:e|ic)s?|promethazine|diphenhydramine|dimenhydrinate|chlorpheniramine|hydroxyzine|doxylamine|clemastine|doxepin|cyproheptadine|cetirizine|levocetirizine|fexofenadine|loratadine|desloratadine|astemizole|terfenadine|rupatadine|azelastine|olopatadine|levocabastine|ketotifen)\b/i,
    rows: [
      {
        rowLabel: 'Crosses BBB',
        rowTone: 'amber',
        cells: [
          { text: 'Crosses (Sedating)', sub: '✗ CI: Elderly, Children, Drivers/Pilots', badge: 'con' },
          { text: 'Does not cross BBB', sub: '✓ Non-sedating', badge: 'pro' },
        ],
      },
      {
        rowLabel: 'Receptors',
        rowTone: 'violet',
        cells: [
          { text: 'Non-selective', sub: '✗ Blocks Muscarinic (Θ), α, 5-HT', badge: 'warn' },
          { text: 'Selective peripheral H1', sub: '✓ Minimal anticholinergic ADR', badge: 'pro' },
        ],
      },
      {
        rowLabel: 'Key Drugs & Uses',
        rowTone: 'cyan',
        cells: [
          'Promethazine, Diphenhydramine, Dimenhydrinate (Muscarinic Θ → EPS, Motion sickness) • Doxylamine+B6 / Dicyclomine (Morning sickness) • Chlorpheniramine (Least sedative 1st-gen; cough) • Doxepin (TCA) • Cyproheptadine (5-HT2 Θ) • Hydroxyzine',
          'Cetirizine (Hydroxyzine metab; most sedative 2nd-gen) • Levocetirizine (potent) • Fexofenadine (Least sedative; daytime ✓) • Loratadine→Desloratadine • Rupatadine (anti-PAF) • Topical: Azelastine (nasal), Olopatadine, Ketotifen',
        ],
      },
      {
        rowLabel: 'Dosing & Safety',
        rowTone: 'rose',
        cells: [
          'Multiple times/day; dry mouth, blurred vision, urinary retention',
          { text: 'Once daily; well-tolerated', sub: '✗ Astemizole & Terfenadine: QT ↑ (Banned)', badge: 'con' },
        ],
      },
    ],
  },
  {
    id: 'autocoids-migraine-gout',
    title: 'Autocoids, Migraine & Gout Pharmacology',
    subtitle: '5-HT, Prostaglandins & Urate Drugs',
    accent: 'violet',
    headers: ['Condition / Class', 'Acute / Reliever', 'Prophylaxis / Chronic'],
    colWidths: ['26%', '37%', '37%'],
    keywords: /\b(autocoid|serotonin|sumatriptan|ergotamine|prostaglandin|dinoprostone|carboprost|latanoprost|migraine|gout|allopurinol|febuxostat|colchicine|probenecid|rasburicase)\b/i,
    rows: [
      {
        rowLabel: 'Migraine',
        rowTone: 'emerald',
        cells: ['Sumatriptan (5-HT1B/1D), Gepants', { text: 'Propranolol, Topiramate, CGRP mAb', sub: '✗ Triptans CI in CAD/Prinzmetal', badge: 'warn' }],
      },
      {
        rowLabel: 'Gout',
        rowTone: 'amber',
        cells: ['NSAIDs / Colchicine (microtubules) / Steroids', { text: 'Allopurinol / Febuxostat (XO)', sub: '✗ Never start Allopurinol in acute flare', badge: 'warn' }],
      },
      {
        rowLabel: 'Prostaglandins',
        rowTone: 'rose',
        cells: ['Latanoprost (PGF2α: glaucoma), Alprostadil (PDA open)', 'Carboprost = PPH (CI in asthma)'],
      },
    ],
  },
];

const ACCENT_STYLES: Record<PharmaTableDef['accent'], { border: string; headerBg: string; badge: string }> = {
  indigo: {
    border: 'border-indigo-500/35',
    headerBg: 'bg-indigo-950/75 text-indigo-100',
    badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
  },
  cyan: {
    border: 'border-cyan-500/35',
    headerBg: 'bg-cyan-950/75 text-cyan-100',
    badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
  },
  emerald: {
    border: 'border-emerald-500/35',
    headerBg: 'bg-emerald-950/75 text-emerald-100',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
  },
  amber: {
    border: 'border-amber-500/35',
    headerBg: 'bg-amber-950/75 text-amber-100',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
  },
  rose: {
    border: 'border-rose-500/35',
    headerBg: 'bg-rose-950/75 text-rose-100',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
  },
  violet: {
    border: 'border-violet-500/35',
    headerBg: 'bg-violet-950/75 text-violet-100',
    badge: 'bg-violet-500/20 text-violet-300 border-violet-400/30',
  },
};

const ROW_TONE_STYLES: Record<NonNullable<PharmaTableDef['rows'][number]['rowTone']>, string> = {
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  rose: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  violet: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  indigo: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  slate: 'bg-slate-700/45 text-slate-200 border-slate-600/40',
};

const SUB_BADGE_STYLES: Record<CellBadge, string> = {
  pro: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25',
  con: 'text-rose-300 bg-rose-500/10 border-rose-500/25',
  warn: 'text-amber-300 bg-amber-500/10 border-amber-500/25',
  neutral: 'text-slate-300 bg-slate-800/70 border-slate-700/60',
};

type PharmaSection =
  | 'general'
  | 'ans'
  | 'autocoids'
  | 'cvs'
  | 'kidney'
  | 'blood'
  | 'cns'
  | 'endocrine'
  | 'git'
  | 'antibiotics'
  | 'anti'
  | 'cancer'
  | 'anaesthesia';

const TABLE_SECTIONS: Record<string, PharmaSection[]> = {
  'clinical-trials': ['general'],
  'drug-categories': ['general'],
  'release-formulations': ['general'],
  'kinetics-zero-first': ['general'],
  'receptors-signaling': ['general', 'ans'],
  'antibiotics-moa': ['antibiotics'],
  'beta-lactams': ['antibiotics'],
  'anticoagulants': ['blood', 'cvs'],
  'antiplatelets-thrombolytics': ['blood', 'cvs'],
  'lipid-lowering': ['cvs', 'blood'],
  'antihypertensives': ['cvs', 'kidney'],
  'beta-blockers': ['ans', 'cvs'],
  'diuretics': ['kidney', 'cvs'],
  'antiarrhythmics': ['cvs'],
  'heart-failure-angina': ['cvs'],
  'cholinergics': ['ans'],
  'sympathomimetics': ['ans'],
  'antiepileptics': ['cns'],
  'antipsychotics-lithium': ['cns'],
  'antidepressants': ['cns'],
  'opioids-nsaids': ['cns', 'autocoids'],
  'anesthetics': ['anaesthesia', 'cns'],
  'diabetes-drugs': ['endocrine'],
  'thyroid-steroids': ['endocrine'],
  'git-drugs': ['git'],
  'respiratory-asthma': ['autocoids', 'git', 'ans'],
  'anti-tb-leprosy': ['anti', 'antibiotics'],
  'antivirals-hiv': ['anti', 'antibiotics'],
  'antifungals': ['anti', 'antibiotics'],
  'antimalarials-parasites': ['anti', 'antibiotics'],
  'chemotherapy-antidotes': ['cancer', 'general', 'cns'],
  'antihistamines-h1': ['autocoids'],
  'autocoids-migraine-gout': ['autocoids', 'cns'],
};

function getCardSection(tags?: string[]): PharmaSection | null {
  if (!tags || tags.length === 0) return null;
  const joined = tags.join(' ').toLowerCase();
  if (joined.includes('generalpharma')) return 'general';
  if (joined.includes('autocoids')) return 'autocoids';
  if (joined.includes('pharma::ans')) return 'ans';
  if (joined.includes('pharma::cvs')) return 'cvs';
  if (joined.includes('pharma::kidney')) return 'kidney';
  if (joined.includes('pharma::blood')) return 'blood';
  if (joined.includes('pharma::cns')) return 'cns';
  if (joined.includes('pharma::endocrine')) return 'endocrine';
  if (joined.includes('pharma::git')) return 'git';
  if (joined.includes('pharma::antibiotics')) return 'antibiotics';
  if (joined.includes('pharma::anti')) return 'anti';
  if (joined.includes('pharma::cancer')) return 'cancer';
  if (joined.includes('anaesthesia-pharma')) return 'anaesthesia';
  return null;
}

function stripForMatching(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/\{\{c\d+::([\s\S]*?)(?:::[\s\S]*?)?\}\}/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    // Strip parenthetical examples like "(e.g., Digoxin)" so incidental mentions don't trigger wrong tables
    .replace(/\([^)]*\be\.g\b[^)]*\)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchPharmaTable(card: {
  question?: string;
  answer?: string;
  tags?: string[];
}): PharmaTableDef | null {
  const qRaw = card.question || '';
  const isCloze = /\{\{c\d+::/.test(qRaw);
  const qClean = stripForMatching(qRaw);

  // For cloze cards, the full tested statement + answer are in `question`; `answer` often
  // holds unrelated QBank explanations. For non-cloze cards, only read the short answer before "Explanation".
  let matchText = qClean;
  if (!isCloze && card.answer) {
    const preExplanation = card.answer.split(/<div[^>]*>\s*Explanation\b/i)[0] || '';
    const aClean = stripForMatching(preExplanation).slice(0, 140);
    matchText = `${qClean} ${aClean}`.trim();
  }

  if (!matchText) return null;

  const section = getCardSection(card.tags);
  let bestTable: PharmaTableDef | null = null;
  let bestScore = 0;

  for (const table of PHARMA_TABLES) {
    if (section) {
      const allowed = TABLE_SECTIONS[table.id];
      if (allowed && !allowed.includes(section)) {
        continue;
      }
    }
    const matches = matchText.match(new RegExp(table.keywords.source, 'gi'));
    const score = matches ? matches.length : 0;
    if (score > bestScore) {
      bestScore = score;
      bestTable = table;
    }
  }

  return bestTable;
}

interface PharmaComparisonTableProps {
  card: Pick<
    Flashcard,
    'question' | 'answer' | 'clinical_pearl' | 'explanation' | 'extracted_ocr_notes'
  > & { id?: string; tags?: string[] };
}

const ZOOM_LEVELS = [100, 115, 130, 145] as const;

export function PharmaComparisonTable({ card }: PharmaComparisonTableProps) {
  const [zoomIdx, setZoomIdx] = useState(0);
  const table = useMemo(() => matchPharmaTable(card), [card]);

  if (!table) {
    return null;
  }

  const zoom = ZOOM_LEVELS[zoomIdx];
  const accent = ACCENT_STYLES[table.accent];
  const baseFontPx = Math.round((11 * zoom) / 100);
  const subFontPx = Math.round((10 * zoom) / 100);

  return (
    <div
      className={`rounded-2xl bg-slate-900/95 border ${accent.border} shadow-md overflow-x-hidden w-full`}
    >
      {/* Header + Inline Zoom Controls */}
      <div className={`px-3.5 py-2.5 flex items-center justify-between gap-2 border-b ${accent.border} ${accent.headerBg}`}>
        <div className="min-w-0 flex items-center gap-2">
          <Table2 className="w-4 h-4 shrink-0 opacity-90" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider truncate">
              {table.title}
            </p>
            <p className="text-[10px] opacity-75 truncate">{table.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 bg-slate-950/60 border border-white/10 rounded-lg px-1.5 py-0.5">
          <button
            type="button"
            onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
            disabled={zoomIdx === 0}
            aria-label="Zoom out table"
            className="p-1 rounded hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-semibold tabular-nums min-w-[34px] text-center">
            {zoom}%
          </span>
          <button
            type="button"
            onClick={() => setZoomIdx((i) => Math.min(ZOOM_LEVELS.length - 1, i + 1))}
            disabled={zoomIdx === ZOOM_LEVELS.length - 1}
            aria-label="Zoom in table"
            className="p-1 rounded hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          {zoomIdx > 0 && (
            <button
              type="button"
              onClick={() => setZoomIdx(0)}
              aria-label="Reset table zoom"
              className="p-1 rounded hover:bg-white/10 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Zero horizontal scroll: table-fixed w-full + break-words */}
      <div className="w-full overflow-x-hidden">
        <table
          className="w-full table-fixed border-collapse text-left"
          style={{ fontSize: `${baseFontPx}px`, lineHeight: 1.35 }}
        >
          <thead>
            <tr className="bg-slate-950/80 border-b border-slate-700/70">
              {table.headers.map((header, idx) => (
                <th
                  key={header}
                  style={table.colWidths?.[idx] ? { width: table.colWidths[idx] } : undefined}
                  className={`px-2 py-2 font-bold uppercase tracking-wide break-words whitespace-normal align-bottom ${
                    idx === 0
                      ? 'text-slate-200 bg-slate-800/70'
                      : idx % 2 === 1
                      ? 'text-cyan-300 bg-cyan-950/30'
                      : 'text-indigo-300 bg-indigo-950/30'
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {table.rows.map((row, rIdx) => {
              const toneClass = ROW_TONE_STYLES[row.rowTone || 'slate'];
              return (
                <tr
                  key={row.rowLabel}
                  className={rIdx % 2 === 0 ? 'bg-slate-900/40' : 'bg-slate-950/40'}
                >
                  <td className="px-2 py-2 align-top break-words whitespace-normal">
                    <span
                      className={`inline-block px-1.5 py-0.5 rounded-md border font-bold leading-snug break-words ${toneClass}`}
                    >
                      {row.rowLabel}
                    </span>
                  </td>
                  {row.cells.map((cell, cIdx) => {
                    const data: TableCellData =
                      typeof cell === 'string' ? { text: cell } : cell;
                    return (
                      <td
                        key={cIdx}
                        className="px-2 py-2 align-top text-slate-200 break-words whitespace-normal"
                      >
                        <div className="font-medium break-words">{data.text}</div>
                        {data.sub && (
                          <div
                            style={{ fontSize: `${subFontPx}px`, lineHeight: 1.25 }}
                            className={`mt-1 inline-block px-1.5 py-0.5 rounded border font-medium break-words ${
                              SUB_BADGE_STYLES[data.badge || 'neutral']
                            }`}
                          >
                            {data.sub}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
