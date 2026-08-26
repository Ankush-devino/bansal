/**
 * useForensicStore — Central shared state for the forensic investigation app.
 *
 * All pages (Cases, Evidence, Collaboration, Audit, Assignment) subscribe to
 * this store so that creating a case or uploading evidence is instantly reflected
 * everywhere without prop-drilling or separate fetch calls.
 *
 * Graceful degradation: when the API / DB is unavailable the store falls back
 * to rich seed data so every page always looks fully populated.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ForensicCase {
  id: number;
  case_id: string;
  title: string;
  description: string;
  crime_type?: string;
  evidence_types?: string[];
  status: "Pending" | "In Progress" | "Completed" | "On Hold";
  priority: "Low" | "Medium" | "High" | "Critical";
  complexity?: "High" | "Medium" | "Low";
  location: string;
  state?: string;
  assigned_to: string;
  created_date: string;
  updated_date: string;
  created_by: string;
  evidence_count: number;
  estimated_days?: number;
  resolution_time_days?: number | null;
}

export interface ForensicEvidence {
  id: number;
  evidence_id: string;
  case_id: string;
  type:
    | "Fingerprint"
    | "Facial Recognition"
    | "DNA"
    | "Digital Forensics"
    | "Iris Scan"
    | "Voice Analysis"
    | "Toxicology"
    | "Ballistics"
    | "Document Forgery"
    | "Network Forensics"
    | "Digital Evidence"
    | "CCTV Footage";
  description: string;
  location?: string;
  physical_location?: string;   // e.g. "Vault B-7, Haryana FSL, Madhuban"
  storage_vault?: string;        // e.g. "VAULT-B7"
  status: "Pending Analysis" | "Analyzing" | "Analyzed";
  uploaded_date: string;
  uploaded_by: string;
  analysis_status: string;
  confidence_score: number;
  blockchain_hash: string;
  file_name?: string;
}

export interface ForensicOfficer {
  id: number;
  officer_id: string;
  name: string;
  rank?: string;
  specialization: string;
  skills?: string[];
  caseload: number;
  max_caseload?: number;
  success_rate: number;
  location: string;
  state?: string;
  experience_years: number;
  email: string;
  active: boolean;
}

export interface ForensicAssignment {
  id: string;
  case_id: string;
  case_title: string;
  officer_id: string;
  officer_name: string;
  match_score: number;
  status: string;
  assigned_at: string;
}

export interface ForensicAuditEntry {
  id: number;
  entry_id: string;
  action: string;
  actor: string;
  target_type: string;
  target_id: string;
  location?: string;
  details: string;
  block_hash: string;
  verified: boolean;
  signature: string;
  timestamp: string;
}

export interface BoardAnnotation {
  id: string;
  author: string;
  text: string;
  timestamp: string;
  color: string;
}

export interface CollabBoard {
  case_id: string;
  annotations: BoardAnnotation[];
}

interface CreateCaseInput {
  title: string;
  description?: string;
  priority?: "Low" | "Medium" | "High" | "Critical";
  complexity?: "High" | "Medium" | "Low";
  crime_type?: string;
  location?: string;
  state?: string;
  created_by?: string;
  estimated_days?: number;
}

interface UploadEvidenceInput {
  case_id: string;
  type: ForensicEvidence["type"];
  description?: string;
  uploaded_by?: string;
  location?: string;
  file_name?: string;
}

interface ForensicStore {
  cases: ForensicCase[];
  evidence: ForensicEvidence[];
  officers: ForensicOfficer[];
  assignments: ForensicAssignment[];
  auditEntries: ForensicAuditEntry[];
  auditLogs: ForensicAuditEntry[];  // alias for auditEntries
  boards: CollabBoard[];
  loading: boolean;
  error: string | null;
  apiOnline: boolean;
  refresh: () => Promise<void>;
  createCase: (input: CreateCaseInput) => Promise<ForensicCase | null>;
  uploadEvidence: (input: UploadEvidenceInput) => Promise<ForensicEvidence | null>;
  addAnnotation: (caseId: string, text: string, author?: string) => void;
}

// ── Seed Data (Haryana Dataset) ───────────────────────────────────────────────

const SEED_CASES: ForensicCase[] = [
  {
    id: 1,
    case_id: "CASE-HR-2024-001",
    title: "Gurugram Cyber ATM Cloning Ring",
    crime_type: "Cyber Crime",
    evidence_types: ["digital evidence", "cctv analysis", "financial fraud"],
    description: "Organised ATM card cloning operation affecting 200+ victims in Sector 14, Gurugram.",
    status: "In Progress",
    priority: "Critical",
    complexity: "High",
    location: "Gurugram",
    state: "Haryana",
    assigned_to: "Rajesh Kumar Sharma",
    created_date: "2024-08-01T09:00:00Z",
    updated_date: "2024-08-20T14:30:00Z",
    created_by: "Inspector Rajesh Kumar Sharma",
    estimated_days: 18,
    evidence_count: 2,
  },
  {
    id: 2,
    case_id: "CASE-HR-2024-002",
    title: "Faridabad Hit-and-Run with Forged Documents",
    crime_type: "Document Forgery",
    evidence_types: ["document analysis", "fingerprint", "cctv analysis"],
    description: "Vehicle involved in fatal hit-and-run on NH-48 had forged registration papers.",
    status: "In Progress",
    priority: "High",
    complexity: "Medium",
    location: "Faridabad",
    state: "Haryana",
    assigned_to: "Priya Venkataraman",
    created_date: "2024-08-03T10:30:00Z",
    updated_date: "2024-08-19T13:45:00Z",
    created_by: "Sub-Inspector Priya Venkataraman",
    estimated_days: 10,
    evidence_count: 2,
  },
  {
    id: 3,
    case_id: "CASE-HR-2024-003",
    title: "Panchkula IT Firm Data Breach",
    crime_type: "Cyber Crime",
    evidence_types: ["digital evidence", "network forensics", "email forensics"],
    description: "Software firm's employee database leaked on dark web. 50,000 records compromised.",
    status: "In Progress",
    priority: "Critical",
    complexity: "High",
    location: "Panchkula",
    state: "Haryana",
    assigned_to: "Harpreet Singh Bedi",
    created_date: "2024-08-05T11:15:00Z",
    updated_date: "2024-08-20T14:50:00Z",
    created_by: "Inspector Harpreet Singh Bedi",
    estimated_days: 21,
    evidence_count: 1,
  },
  {
    id: 4,
    case_id: "CASE-HR-2024-004",
    title: "Ambala Cantonment Poisoning Case",
    crime_type: "Homicide",
    evidence_types: ["toxicology", "dna", "biological evidence"],
    description: "Suspected poisoning death of a family of three in Model Town, Ambala. Toxicology pending.",
    status: "In Progress",
    priority: "Critical",
    complexity: "High",
    location: "Ambala",
    state: "Haryana",
    assigned_to: "Arun Singh Chauhan",
    created_date: "2024-08-06T14:00:00Z",
    updated_date: "2024-08-18T16:00:00Z",
    created_by: "Inspector Arun Singh Chauhan",
    estimated_days: 25,
    evidence_count: 2,
  },
  {
    id: 5,
    case_id: "CASE-HR-2024-005",
    title: "Rohtak Jewellery Heist",
    crime_type: "Robbery",
    evidence_types: ["fingerprint", "cctv analysis", "ballistics"],
    description: "Armed robbery at a gold showroom in Civil Lines, Rohtak. Two suspects on CCTV.",
    status: "In Progress",
    priority: "High",
    complexity: "Medium",
    location: "Rohtak",
    state: "Haryana",
    assigned_to: "Suresh Babu Reddy",
    created_date: "2024-08-07T16:20:00Z",
    updated_date: "2024-08-20T11:00:00Z",
    created_by: "Inspector Suresh Babu Reddy",
    estimated_days: 12,
    evidence_count: 1,
  },
  {
    id: 6,
    case_id: "CASE-HR-2024-006",
    title: "Karnal Illegal Arms Cache",
    crime_type: "Arms Trafficking",
    evidence_types: ["ballistics", "firearms", "narcotics"],
    description: "Illegal arms cache discovered in a warehouse on GT Road, Karnal.",
    status: "Pending",
    priority: "High",
    complexity: "Medium",
    location: "Karnal",
    state: "Haryana",
    assigned_to: "",
    created_date: "2024-08-08T08:45:00Z",
    updated_date: "2024-08-08T08:45:00Z",
    created_by: "Inspector Mohammed Khalid Ansari",
    estimated_days: 14,
    evidence_count: 1,
  },
  {
    id: 7,
    case_id: "CASE-HR-2024-007",
    title: "Sonipat Narcotics Syndicate",
    crime_type: "Drug Trafficking",
    evidence_types: ["narcotics", "chemical analysis", "fingerprint"],
    description: "Large-scale narcotics network operating out of Murthal area, Sonipat.",
    status: "In Progress",
    priority: "Critical",
    complexity: "High",
    location: "Sonipat",
    state: "Haryana",
    assigned_to: "Vikram Joshi",
    created_date: "2024-08-09T13:10:00Z",
    updated_date: "2024-08-20T10:30:00Z",
    created_by: "Inspector Vikram Joshi",
    estimated_days: 30,
    evidence_count: 0,
  },
  {
    id: 8,
    case_id: "CASE-HR-2024-008",
    title: "Hisar Investment Fraud Scheme",
    crime_type: "Financial Fraud",
    evidence_types: ["financial fraud", "document analysis", "digital evidence"],
    description: "Ponzi scheme defrauding 1,200 investors of ₹45 crore via a fake real-estate firm.",
    status: "In Progress",
    priority: "High",
    complexity: "High",
    location: "Hisar",
    state: "Haryana",
    assigned_to: "Meenakshi Iyer",
    created_date: "2024-08-09T15:00:00Z",
    updated_date: "2024-08-19T17:00:00Z",
    created_by: "Sub-Inspector Meenakshi Iyer",
    estimated_days: 20,
    evidence_count: 0,
  },
  {
    id: 9,
    case_id: "CASE-HR-2024-009",
    title: "Kurukshetra Village Sexual Assault",
    crime_type: "Sexual Assault",
    evidence_types: ["dna", "biological evidence", "cctv analysis"],
    description: "Assault case in Thanesar village. DNA evidence collected and CCTV from 3 angles available.",
    status: "Completed",
    priority: "Critical",
    complexity: "High",
    location: "Kurukshetra",
    state: "Haryana",
    assigned_to: "Arun Singh Chauhan",
    created_date: "2024-08-10T10:00:00Z",
    updated_date: "2024-08-20T09:15:00Z",
    created_by: "Inspector Arun Singh Chauhan",
    estimated_days: 15,
    evidence_count: 1,
  },
  {
    id: 10,
    case_id: "CASE-HR-2024-010",
    title: "Panipat Heritage Temple Idol Theft",
    crime_type: "Theft",
    evidence_types: ["fingerprint", "cctv analysis", "document analysis"],
    description: "Ancient idols stolen from protected Devi temple, Panipat. Multiple fingerprints recovered.",
    status: "Completed",
    priority: "Medium",
    complexity: "Low",
    location: "Panipat",
    state: "Haryana",
    assigned_to: "Anjali Deshmukh",
    created_date: "2024-08-11T12:00:00Z",
    updated_date: "2024-08-18T11:30:00Z",
    created_by: "Assistant Inspector Anjali Deshmukh",
    estimated_days: 7,
    evidence_count: 0,
  },
];

const SEED_EVIDENCE: ForensicEvidence[] = [
  {
    id: 1,
    evidence_id: "EV-HR-001",
    case_id: "CASE-HR-2024-001",
    type: "Digital Forensics",
    description: "Cloned card dump from ATM machine logs, Sector 14",
    location: "Gurugram",
    physical_location: "Digital Evidence Lab, Haryana FSL, Madhuban, Karnal — Rack D-3",
    storage_vault: "VAULT-D3",
    status: "Analyzed",
    uploaded_date: "2024-08-01T09:30:00Z",
    uploaded_by: "Rajesh Kumar Sharma",
    analysis_status: "Match Found",
    confidence_score: 97.4,
    blockchain_hash: "0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    file_name: "atm_logs.bin",
  },
  {
    id: 2,
    evidence_id: "EV-HR-002",
    case_id: "CASE-HR-2024-001",
    type: "Facial Recognition",
    description: "ATM camera footage showing suspect near DLF Cyber City",
    location: "Gurugram",
    physical_location: "Video Analysis Unit, Haryana FSL, Madhuban — Media Vault V-11",
    storage_vault: "VAULT-V11",
    status: "Analyzed",
    uploaded_date: "2024-08-01T10:15:00Z",
    uploaded_by: "Priya Venkataraman",
    analysis_status: "Processing",
    confidence_score: 72.1,
    blockchain_hash: "0x2a4c8b9f1e3d5c7a2f9e1b3a5d7c9e1f8a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d",
    file_name: "atm_cam_01.mp4",
  },
  {
    id: 3,
    evidence_id: "EV-HR-003",
    case_id: "CASE-HR-2024-002",
    type: "Document Forgery",
    description: "Forged vehicle registration papers from NH-48 accident site",
    location: "Faridabad",
    physical_location: "Document Examination Division, Haryana FSL, Madhuban — Cabinet A-7",
    storage_vault: "VAULT-A7",
    status: "Analyzing",
    uploaded_date: "2024-08-03T11:00:00Z",
    uploaded_by: "Ravi Shankar Gupta",
    analysis_status: "In Progress",
    confidence_score: 55.0,
    blockchain_hash: "0x5e7a9b1c3f2d4e6a8b0c1d3e5f7a9b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a",
    file_name: "reg_papers.pdf",
  },
  {
    id: 4,
    evidence_id: "EV-HR-004",
    case_id: "CASE-HR-2024-002",
    type: "Fingerprint",
    description: "Latent prints from steering wheel of hit-and-run vehicle",
    location: "Faridabad",
    physical_location: "Fingerprint Bureau, Haryana FSL, Madhuban — Cold Vault B-2",
    storage_vault: "VAULT-B2",
    status: "Analyzed",
    uploaded_date: "2024-08-03T12:30:00Z",
    uploaded_by: "Fatima Sheikh",
    analysis_status: "Match Found",
    confidence_score: 99.1,
    blockchain_hash: "0x8b0c1d3e5f7a9b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c",
    file_name: "fingerprint_scan.jpg",
  },
  {
    id: 5,
    evidence_id: "EV-HR-005",
    case_id: "CASE-HR-2024-003",
    type: "Network Forensics",
    description: "Server access logs from breached IT firm system in Panchkula",
    location: "Panchkula",
    physical_location: "Cyber Crime Cell, Haryana FSL, Madhuban — Secure Server Room S-1",
    storage_vault: "VAULT-S1",
    status: "Analyzing",
    uploaded_date: "2024-08-05T13:45:00Z",
    uploaded_by: "Harpreet Singh Bedi",
    analysis_status: "In Progress",
    confidence_score: 41.3,
    blockchain_hash: "0x3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f",
    file_name: "server_logs.tar.gz",
  },
  {
    id: 6,
    evidence_id: "EV-HR-006",
    case_id: "CASE-HR-2024-004",
    type: "Toxicology",
    description: "Blood and tissue samples from deceased family, Model Town Ambala",
    location: "Ambala",
    physical_location: "Bio-Hazard Lab, Haryana FSL, Madhuban — Cryo Vault C-9 (−80°C)",
    storage_vault: "VAULT-C9",
    status: "Analyzing",
    uploaded_date: "2024-08-06T15:00:00Z",
    uploaded_by: "Anjali Deshmukh",
    analysis_status: "In Progress",
    confidence_score: 30.0,
    blockchain_hash: "0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b",
    file_name: "toxicology_report.pdf",
  },
  {
    id: 7,
    evidence_id: "EV-HR-007",
    case_id: "CASE-HR-2024-004",
    type: "DNA",
    description: "Hair and biological samples collected from Ambala crime scene",
    location: "Ambala",
    physical_location: "DNA Lab, Haryana FSL, Madhuban — Bio Vault BV-4 (Sealed, −20°C)",
    storage_vault: "VAULT-BV4",
    status: "Pending Analysis",
    uploaded_date: "2024-08-06T16:30:00Z",
    uploaded_by: "Arun Singh Chauhan",
    analysis_status: "Pending",
    confidence_score: 0,
    blockchain_hash: "0x4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c",
    file_name: "dna_sample_001.zip",
  },
  {
    id: 8,
    evidence_id: "EV-HR-008",
    case_id: "CASE-HR-2024-005",
    type: "Fingerprint",
    description: "Multiple latent prints from gold showroom counter, Civil Lines Rohtak",
    location: "Rohtak",
    physical_location: "Fingerprint Bureau, Haryana FSL, Madhuban — Cold Vault B-7",
    storage_vault: "VAULT-B7",
    status: "Analyzed",
    uploaded_date: "2024-08-07T17:15:00Z",
    uploaded_by: "Rajesh Kumar Sharma",
    analysis_status: "Match Found",
    confidence_score: 96.8,
    blockchain_hash: "0x9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d",
    file_name: "showroom_prints.jpg",
  },
  {
    id: 9,
    evidence_id: "EV-HR-009",
    case_id: "CASE-HR-2024-006",
    type: "Ballistics",
    description: "7 recovered firearms from GT Road warehouse, Karnal — ballistics pending",
    location: "Karnal",
    physical_location: "Ballistics & Firearms Unit, Haryana FSL, Madhuban — Armory Vault AR-2",
    storage_vault: "VAULT-AR2",
    status: "Pending Analysis",
    uploaded_date: "2024-08-08T09:30:00Z",
    uploaded_by: "Mohammed Khalid Ansari",
    analysis_status: "Pending",
    confidence_score: 0,
    blockchain_hash: "0x6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e",
    file_name: "ballistics_report.pdf",
  },
  {
    id: 10,
    evidence_id: "EV-HR-010",
    case_id: "CASE-HR-2024-009",
    type: "DNA",
    description: "DNA evidence collected from Thanesar village assault scene, Kurukshetra",
    location: "Kurukshetra",
    physical_location: "DNA Lab, Haryana FSL, Madhuban — Bio Vault BV-1 (Sealed, −20°C)",
    storage_vault: "VAULT-BV1",
    status: "Analyzed",
    uploaded_date: "2024-08-10T11:00:00Z",
    uploaded_by: "Arun Singh Chauhan",
    analysis_status: "Match Found",
    confidence_score: 98.9,
    blockchain_hash: "0x3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b",
    file_name: "dna_evidence.zip",
  },
];

const SEED_OFFICERS: ForensicOfficer[] = [

  {
    id: 1,
    officer_id: "OFF-001",
    name: "Rajesh Kumar Sharma",
    rank: "Inspector",
    specialization: "Fingerprint Analysis",
    skills: ["fingerprint", "latent print", "dactyloscopy"],
    caseload: 3,
    max_caseload: 6,
    success_rate: 94.5,
    location: "Gurugram",
    state: "Haryana",
    experience_years: 12,
    email: "rajesh.sharma@haryana.police.gov.in",
    active: true,
  },
  {
    id: 2,
    officer_id: "OFF-002",
    name: "Priya Venkataraman",
    rank: "Sub-Inspector",
    specialization: "Digital Forensics",
    skills: ["digital evidence", "cyber crime", "mobile forensics", "data recovery"],
    caseload: 2,
    max_caseload: 6,
    success_rate: 91.2,
    location: "Faridabad",
    state: "Haryana",
    experience_years: 7,
    email: "priya.v@haryana.police.gov.in",
    active: true,
  },
  {
    id: 3,
    officer_id: "OFF-003",
    name: "Arun Singh Chauhan",
    rank: "Inspector",
    specialization: "DNA Analysis",
    skills: ["dna", "blood analysis", "biological evidence", "serology"],
    caseload: 4,
    max_caseload: 5,
    success_rate: 97.1,
    location: "Ambala",
    state: "Haryana",
    experience_years: 15,
    email: "arun.chauhan@haryana.police.gov.in",
    active: true,
  },
  {
    id: 4,
    officer_id: "OFF-004",
    name: "Meenakshi Iyer",
    rank: "Sub-Inspector",
    specialization: "Facial Recognition",
    skills: ["facial recognition", "cctv analysis", "image enhancement", "biometric"],
    caseload: 2,
    max_caseload: 6,
    success_rate: 88.4,
    location: "Hisar",
    state: "Haryana",
    experience_years: 5,
    email: "meenakshi.iyer@haryana.police.gov.in",
    active: true,
  },
  {
    id: 5,
    officer_id: "OFF-005",
    name: "Suresh Babu Reddy",
    rank: "Inspector",
    specialization: "Multi-Modal Biometrics",
    skills: ["biometric", "iris scan", "fingerprint", "facial recognition", "voice analysis"],
    caseload: 3,
    max_caseload: 5,
    success_rate: 93.8,
    location: "Rohtak",
    state: "Haryana",
    experience_years: 10,
    email: "suresh.reddy@haryana.police.gov.in",
    active: true,
  },
  {
    id: 6,
    officer_id: "OFF-006",
    name: "Anjali Deshmukh",
    rank: "Assistant Inspector",
    specialization: "Toxicology & Chemical Analysis",
    skills: ["toxicology", "poison detection", "drug analysis", "chemical evidence"],
    caseload: 2,
    max_caseload: 6,
    success_rate: 90.6,
    location: "Panipat",
    state: "Haryana",
    experience_years: 8,
    email: "anjali.d@haryana.police.gov.in",
    active: true,
  },
  {
    id: 7,
    officer_id: "OFF-007",
    name: "Mohammed Khalid Ansari",
    rank: "Inspector",
    specialization: "Ballistics & Firearms",
    skills: ["ballistics", "firearms", "gunshot residue", "trajectory analysis"],
    caseload: 3,
    max_caseload: 5,
    success_rate: 95.3,
    location: "Karnal",
    state: "Haryana",
    experience_years: 14,
    email: "mk.ansari@haryana.police.gov.in",
    active: true,
  },
  {
    id: 8,
    officer_id: "OFF-008",
    name: "Kavitha Nambiar",
    rank: "Sub-Inspector",
    specialization: "Document Forgery & Handwriting",
    skills: ["document analysis", "handwriting", "forgery detection", "ink analysis"],
    caseload: 1,
    max_caseload: 6,
    success_rate: 86.9,
    location: "Yamunanagar",
    state: "Haryana",
    experience_years: 6,
    email: "kavitha.n@haryana.police.gov.in",
    active: true,
  },
  {
    id: 9,
    officer_id: "OFF-009",
    name: "Vikram Joshi",
    rank: "Inspector",
    specialization: "Cyber Crime & Financial Fraud",
    skills: ["cyber crime", "financial fraud", "digital evidence", "cryptocurrency", "phishing"],
    caseload: 4,
    max_caseload: 6,
    success_rate: 92.4,
    location: "Sonipat",
    state: "Haryana",
    experience_years: 9,
    email: "vikram.joshi@haryana.police.gov.in",
    active: true,
  },
  {
    id: 10,
    officer_id: "OFF-010",
    name: "Sunita Patel",
    rank: "Sub-Inspector",
    specialization: "Crime Scene Investigation",
    skills: ["crime scene", "evidence collection", "photography", "bloodstain pattern"],
    caseload: 2,
    max_caseload: 6,
    success_rate: 82.7,
    location: "Bhiwani",
    state: "Haryana",
    experience_years: 4,
    email: "sunita.patel@haryana.police.gov.in",
    active: true,
  },
  {
    id: 11,
    officer_id: "OFF-011",
    name: "Deepak Narayan Mishra",
    rank: "Inspector",
    specialization: "Narcotics & Drug Trafficking",
    skills: ["narcotics", "drug trafficking", "chemical analysis", "undercover"],
    caseload: 3,
    max_caseload: 5,
    success_rate: 89.1,
    location: "Sirsa",
    state: "Haryana",
    experience_years: 11,
    email: "dn.mishra@haryana.police.gov.in",
    active: true,
  },
  {
    id: 12,
    officer_id: "OFF-012",
    name: "Lakshmi Subramanian",
    rank: "Assistant Inspector",
    specialization: "Digital Forensics",
    skills: ["digital evidence", "social media", "email forensics", "network forensics"],
    caseload: 1,
    max_caseload: 6,
    success_rate: 87.3,
    location: "Rewari",
    state: "Haryana",
    experience_years: 5,
    email: "lakshmi.s@haryana.police.gov.in",
    active: true,
  },
  {
    id: 13,
    officer_id: "OFF-013",
    name: "Ravi Shankar Gupta",
    rank: "Inspector",
    specialization: "Fraud & White Collar Crime",
    skills: ["financial fraud", "accounting forensics", "document analysis", "corporate crime"],
    caseload: 2,
    max_caseload: 5,
    success_rate: 91.7,
    location: "Jhajjar",
    state: "Haryana",
    experience_years: 13,
    email: "rs.gupta@haryana.police.gov.in",
    active: true,
  },
  {
    id: 14,
    officer_id: "OFF-014",
    name: "Fatima Sheikh",
    rank: "Sub-Inspector",
    specialization: "Fingerprint Analysis",
    skills: ["fingerprint", "latent print", "AFIS", "dactyloscopy"],
    caseload: 3,
    max_caseload: 6,
    success_rate: 88.9,
    location: "Kurukshetra",
    state: "Haryana",
    experience_years: 6,
    email: "fatima.sheikh@haryana.police.gov.in",
    active: true,
  },
  {
    id: 15,
    officer_id: "OFF-015",
    name: "Harpreet Singh Bedi",
    rank: "Inspector",
    specialization: "Cybercrime & Network Security",
    skills: ["cyber crime", "network forensics", "hacking investigation", "dark web"],
    caseload: 2,
    max_caseload: 5,
    success_rate: 93.2,
    location: "Panchkula",
    state: "Haryana",
    experience_years: 10,
    email: "harpreet.bedi@haryana.police.gov.in",
    active: true,
  },
];

const SEED_AUDIT: ForensicAuditEntry[] = [
  {
    id: 1,
    entry_id: "AUDIT-HR-001",
    action: "Evidence Uploaded",
    actor: "Inspector Rajesh Kumar Sharma",
    target_type: "Evidence",
    target_id: "EV-HR-001",
    location: "Gurugram",
    details: "Cloned ATM logs evidence uploaded for CASE-HR-2024-001 (Gurugram)",
    block_hash: "0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    verified: true,
    signature: "SIGNED_RSA4096_GURUGRAM_CYBER_UNIT",
    timestamp: "2024-08-20T14:32:15Z",
  },
  {
    id: 2,
    entry_id: "AUDIT-HR-002",
    action: "Analysis Started",
    actor: "ForensicAI Automated Engine",
    target_type: "Evidence",
    target_id: "EV-HR-001",
    location: "Gurugram",
    details: "Automated digital forensics analysis and card dump parsing initiated",
    block_hash: "0x5e7a9b1c3f2d4e6a8b0c1d3e5f7a9b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a",
    verified: true,
    signature: "SIGNED_AI_NODE_01",
    timestamp: "2024-08-20T13:45:22Z",
  },
  {
    id: 3,
    entry_id: "AUDIT-HR-003",
    action: "Case Created",
    actor: "Sub-Inspector Priya Venkataraman",
    target_type: "Case",
    target_id: "CASE-HR-2024-002",
    location: "Faridabad",
    details: "New case created: Faridabad Hit-and-Run with Forged Documents on NH-48",
    block_hash: "0x1f3d5c7a9b1e2a4c6e8f0a2c4e6a8b0d2e4f6a8c0e2a4c6e8f0a2c4e6a8b0d2e",
    verified: true,
    signature: "SIGNED_FARIDABAD_HQ",
    timestamp: "2024-08-20T12:20:08Z",
  },
  {
    id: 4,
    entry_id: "AUDIT-HR-004",
    action: "Evidence Accessed",
    actor: "Inspector Harpreet Singh Bedi",
    target_type: "Evidence",
    target_id: "EV-HR-005",
    location: "Panchkula",
    details: "Dark web breach server logs accessed for incident pattern correlation in Panchkula",
    block_hash: "0x8b0c1d3e5f7a9b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c",
    verified: true,
    signature: "SIGNED_PANCHKULA_CYBER",
    timestamp: "2024-08-20T11:15:42Z",
  },
  {
    id: 5,
    entry_id: "AUDIT-HR-005",
    action: "Chain of Custody Transfer",
    actor: "Inspector Arun Singh Chauhan",
    target_type: "Evidence",
    target_id: "EV-HR-007",
    location: "Ambala",
    details: "Biological DNA samples transferred from Ambala Cantonment Scene to Madhuban Forensic Science Laboratory",
    block_hash: "0x3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f",
    verified: true,
    signature: "SIGNED_FSL_MADHUBAN",
    timestamp: "2024-08-20T10:05:33Z",
  },
  {
    id: 6,
    entry_id: "AUDIT-HR-006",
    action: "Biometric Verified",
    actor: "Inspector Suresh Babu Reddy",
    target_type: "Case",
    target_id: "CASE-HR-2024-005",
    location: "Rohtak",
    details: "Latent fingerprint EV-HR-008 verified with 96.8% confidence against Rohtak district crime database",
    block_hash: "0x0a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b",
    verified: true,
    signature: "SIGNED_ROHTAK_BIOMETRIC_CELL",
    timestamp: "2024-08-20T09:30:15Z",
  },
  {
    id: 7,
    entry_id: "AUDIT-HR-007",
    action: "Officer Assigned",
    actor: "AI Case Assignment System",
    target_type: "Case",
    target_id: "CASE-HR-2024-006",
    location: "Karnal",
    details: "Inspector Mohammed Khalid Ansari assigned to Karnal Illegal Arms Cache via multi-factor matching score (95.3% resolution rate)",
    block_hash: "0xb1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2",
    verified: true,
    signature: "SIGNED_AI_DISPATCH_SYSTEM",
    timestamp: "2024-08-20T08:00:00Z",
  },
  {
    id: 8,
    entry_id: "AUDIT-HR-008",
    action: "Evidence Analyzed",
    actor: "Inspector Arun Singh Chauhan",
    target_type: "Evidence",
    target_id: "EV-HR-010",
    location: "Kurukshetra",
    details: "Thanesar village DNA profiling completed (98.9% match). Blockchain ledger state notarized.",
    block_hash: "0x3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b",
    verified: true,
    signature: "SIGNED_KURUKSHETRA_DIVISION",
    timestamp: "2024-08-20T07:15:00Z",
  },
];

const SEED_ASSIGNMENTS: ForensicAssignment[] = [
  {
    id: "ASG-HR-001",
    case_id: "CASE-HR-2024-001",
    case_title: "Gurugram Cyber ATM Cloning Ring",
    officer_id: "OFF-001",
    officer_name: "Rajesh Kumar Sharma",
    match_score: 96.5,
    status: "Active",
    assigned_at: "2024-08-02T10:00:00Z",
  },
  {
    id: "ASG-HR-002",
    case_id: "CASE-HR-2024-002",
    case_title: "Faridabad Hit-and-Run with Forged Documents",
    officer_id: "OFF-002",
    officer_name: "Priya Venkataraman",
    match_score: 93.8,
    status: "Active",
    assigned_at: "2024-08-04T11:30:00Z",
  },
  {
    id: "ASG-HR-003",
    case_id: "CASE-HR-2024-003",
    case_title: "Panchkula IT Firm Data Breach",
    officer_id: "OFF-015",
    officer_name: "Harpreet Singh Bedi",
    match_score: 98.2,
    status: "Active",
    assigned_at: "2024-08-06T09:15:00Z",
  },
  {
    id: "ASG-HR-004",
    case_id: "CASE-HR-2024-004",
    case_title: "Ambala Cantonment Poisoning Case",
    officer_id: "OFF-003",
    officer_name: "Arun Singh Chauhan",
    match_score: 95.0,
    status: "Active",
    assigned_at: "2024-08-07T14:20:00Z",
  },
  {
    id: "ASG-HR-005",
    case_id: "CASE-HR-2024-005",
    case_title: "Rohtak Jewellery Heist",
    officer_id: "OFF-005",
    officer_name: "Suresh Babu Reddy",
    match_score: 92.4,
    status: "Active",
    assigned_at: "2024-08-08T16:45:00Z",
  },
];

// ── Context ───────────────────────────────────────────────────────────────────

const ForensicContext = createContext<ForensicStore | null>(null);

const ASSIGNMENT_API = "http://localhost:8001";

// ── Provider ──────────────────────────────────────────────────────────────────

export function ForensicProvider({ children }: { children: ReactNode }) {
  const [cases, setCases] = useState<ForensicCase[]>(SEED_CASES);
  const [evidence, setEvidence] = useState<ForensicEvidence[]>(SEED_EVIDENCE);
  const [officers, setOfficers] = useState<ForensicOfficer[]>(SEED_OFFICERS);
  const [assignments, setAssignments] = useState<ForensicAssignment[]>(SEED_ASSIGNMENTS);
  const [auditEntries, setAuditEntries] = useState<ForensicAuditEntry[]>(SEED_AUDIT);
  const [boards, setBoards] = useState<CollabBoard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiOnline, setApiOnline] = useState(false);

  const annotationsRef = useRef<Record<string, BoardAnnotation[]>>({});

  const recomputeBoards = useCallback(
    (latestCases: ForensicCase[]) => {
      const newBoards: CollabBoard[] = latestCases.map((c) => ({
        case_id: c.case_id,
        annotations: annotationsRef.current[c.case_id] ?? [],
      }));
      setBoards(newBoards);
    },
    []
  );

  // ── API fetchers ────────────────────────────────────────────────────────────

  const fetchData = useCallback(async () => {
    setLoading(true);
    let assignmentApiSuccess = false;

    // 1. Try assignment API first (http://localhost:8001) as primary source for cases, evidence, officers, assignments
    try {
      const [casesRes, officersRes, assignRes, evidenceRes] = await Promise.all([
        fetch(`${ASSIGNMENT_API}/cases`),
        fetch(`${ASSIGNMENT_API}/officers`),
        fetch(`${ASSIGNMENT_API}/assignments`),
        fetch(`${ASSIGNMENT_API}/evidence`),
      ]);

      if (casesRes.ok && officersRes.ok) {
        const [casesData, officersData, assignData, evidenceData] = await Promise.all([
          casesRes.json(),
          officersRes.json(),
          assignRes.ok ? assignRes.json() : { data: [] },
          evidenceRes.ok ? evidenceRes.json() : { data: [] },
        ]);

        if (casesData.data && casesData.data.length > 0) {
          const mappedCases: ForensicCase[] = casesData.data.map((c: any, i: number) => ({
            id: i + 1,
            case_id: c.id || c.case_id,
            title: c.title,
            description: c.description || "",
            crime_type: c.crime_type,
            evidence_types: c.evidence_types || [],
            status: c.status || (c.assigned ? "In Progress" : "Pending"),
            priority: c.priority || "Medium",
            complexity: c.complexity || "Medium",
            location: c.location || "Haryana",
            state: c.state || "Haryana",
            assigned_to: c.assigned_to || (c.assignment ? c.assignment.officer_name : ""),
            created_date: c.created_date || new Date().toISOString(),
            updated_date: new Date().toISOString(),
            created_by: c.created_by || "System",
            evidence_count: c.evidence_count || (c.evidence_types?.length ?? 0),
            estimated_days: c.estimated_days || 14,
          }));
          setCases(mappedCases);
          recomputeBoards(mappedCases);
        }

        if (officersData.data && officersData.data.length > 0) {
          const mappedOfficers: ForensicOfficer[] = officersData.data.map((o: any, i: number) => ({
            id: i + 1,
            officer_id: o.id || o.officer_id,
            name: o.name,
            rank: o.rank,
            specialization: o.specialization,
            skills: o.skills || [],
            caseload: o.caseload || 0,
            max_caseload: o.max_caseload || 6,
            success_rate: o.success_rate || 90,
            location: o.location || "Haryana",
            state: o.state || "Haryana",
            experience_years: o.experience_years || 5,
            email: `${o.name?.toLowerCase().replace(/\s+/g, ".")}@haryana.police.gov.in`,
            active: o.active !== false,
          }));
          setOfficers(mappedOfficers);
        }

        if (assignData.data) {
          setAssignments(assignData.data.filter((a: any) => a.status === "Active"));
        }

        if (evidenceData.data && evidenceData.data.length > 0) {
          const mappedEvidence: ForensicEvidence[] = evidenceData.data.map((e: any, i: number) => ({
            id: i + 1,
            evidence_id: e.id || e.evidence_id,
            case_id: e.case_id,
            type: e.type || "Digital Forensics",
            description: e.description || "",
            location: e.location || "Haryana",
            status: e.status || "Analyzed",
            uploaded_date: e.uploaded_date || new Date().toISOString(),
            uploaded_by: e.uploaded_by || "Officer",
            analysis_status: e.analysis_result || "Match Found",
            confidence_score: e.confidence || 95.0,
            blockchain_hash: `0x${Math.random().toString(16).slice(2, 34)}${Math.random().toString(16).slice(2, 34)}`,
            file_name: e.file_name,
          }));
          setEvidence(mappedEvidence);
        }

        assignmentApiSuccess = true;
        setApiOnline(true);
        setError(null);
      }
    } catch {
      // assignment API unavailable, fall back to Express or seed data
    }

    // 2. Try Express endpoints if assignment API was not reachable
    if (!assignmentApiSuccess) {
      try {
        const [casesRes, evidenceRes, officersRes, auditRes] = await Promise.all([
          fetch("/api/cases"),
          fetch("/api/evidence"),
          fetch("/api/officers"),
          fetch("/api/blockchain/audit"),
        ]);

        if (casesRes.ok) {
          const [casesData, evidenceData, officersData, auditData] = await Promise.all([
            casesRes.json(),
            evidenceRes.json(),
            officersRes.json(),
            auditRes.json(),
          ]);

          if (casesData.success && casesData.data.length > 0) {
            setCases(casesData.data);
            recomputeBoards(casesData.data);
          } else {
            recomputeBoards(SEED_CASES);
          }
          if (evidenceData.success && evidenceData.data.length > 0) setEvidence(evidenceData.data);
          if (officersData.success && officersData.data.length > 0) setOfficers(officersData.data);
          if (auditData.success && auditData.data.length > 0) setAuditEntries(auditData.data);

          setApiOnline(true);
          setError(null);
        } else {
          throw new Error("Express API unavailable");
        }
      } catch {
        // Use seed data
        setApiOnline(false);
        recomputeBoards(cases);
      }
    }

    setLoading(false);
  }, [cases, recomputeBoards]);

  useEffect(() => {
    fetchData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    recomputeBoards(SEED_CASES);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Actions ─────────────────────────────────────────────────────────────────

  const refresh = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  const createCase = useCallback(
    async (input: CreateCaseInput): Promise<ForensicCase | null> => {
      const caseId = `CASE-HR-${new Date().getFullYear()}-${String(cases.length + 1).padStart(3, "0")}`;
      const newCase: ForensicCase = {
        id: Date.now(),
        case_id: caseId,
        title: input.title,
        description: input.description ?? "",
        crime_type: input.crime_type ?? "Cyber Crime",
        evidence_types: ["digital evidence", "fingerprint"],
        status: "Pending",
        priority: input.priority ?? "Medium",
        complexity: input.complexity ?? "Medium",
        location: input.location ?? "Gurugram",
        state: input.state ?? "Haryana",
        assigned_to: "",
        created_date: new Date().toISOString(),
        updated_date: new Date().toISOString(),
        created_by: input.created_by ?? "Inspector Rajesh Kumar Sharma",
        evidence_count: 0,
        estimated_days: input.estimated_days ?? 14,
      };

      // Try Assignment API first
      try {
        await fetch(`${ASSIGNMENT_API}/cases`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: newCase.title,
            crime_type: newCase.crime_type,
            evidence_types: newCase.evidence_types,
            priority: newCase.priority,
            complexity: newCase.complexity,
            location: newCase.location,
            state: newCase.state,
            estimated_days: newCase.estimated_days,
            description: newCase.description,
          }),
        });
      } catch {
        // fallback
      }

      // Optimistic local update
      const updatedCases = [newCase, ...cases];
      setCases(updatedCases);
      recomputeBoards(updatedCases);

      // Local audit entry
      const auditEntry: ForensicAuditEntry = {
        id: Date.now(),
        entry_id: `AUDIT-HR-${Date.now()}`,
        action: "Case Created",
        actor: input.created_by ?? "Inspector Rajesh Kumar Sharma",
        target_type: "Case",
        target_id: newCase.case_id,
        location: newCase.location,
        details: `New case created in ${newCase.location}, Haryana: ${input.title}`,
        block_hash: `0x${Math.random().toString(16).slice(2, 34)}${Math.random().toString(16).slice(2, 34)}`,
        verified: true,
        signature: `SIGNED_HR_POLICE_${newCase.location.toUpperCase()}`,
        timestamp: new Date().toISOString(),
      };
      setAuditEntries((prev) => [auditEntry, ...prev]);

      return newCase;
    },
    [cases, recomputeBoards]
  );

  const uploadEvidence = useCallback(
    async (input: UploadEvidenceInput): Promise<ForensicEvidence | null> => {
      const caseEvCount = evidence.filter((e) => e.case_id === input.case_id).length;
      const targetCase = cases.find((c) => c.case_id === input.case_id);
      const evLocation = input.location || targetCase?.location || "Haryana";
      const newEvId = `EV-HR-${String(evidence.length + 1).padStart(3, "0")}`;

      const newEvidence: ForensicEvidence = {
        id: Date.now(),
        evidence_id: newEvId,
        case_id: input.case_id,
        type: input.type,
        description: input.description ?? "",
        location: evLocation,
        status: "Pending Analysis",
        uploaded_date: new Date().toISOString(),
        uploaded_by: input.uploaded_by ?? "Officer",
        analysis_status: "Pending",
        confidence_score: 0,
        blockchain_hash: `0x${Math.random().toString(16).slice(2, 34)}${Math.random().toString(16).slice(2, 34)}`,
        file_name: input.file_name || `${input.type.toLowerCase().replace(/\s+/g, "_")}_sample.dat`,
      };

      // Try Assignment API
      try {
        await fetch(`${ASSIGNMENT_API}/evidence`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            case_id: input.case_id,
            type: input.type,
            description: input.description ?? "",
            uploaded_by: input.uploaded_by ?? "Officer",
            location: evLocation,
            file_name: newEvidence.file_name,
          }),
        });
      } catch {
        // fallback
      }

      setEvidence((prev) => [newEvidence, ...prev]);

      // Update evidence_count on the case
      setCases((prev) =>
        prev.map((c) =>
          c.case_id === input.case_id
            ? { ...c, evidence_count: (c.evidence_count || 0) + 1 }
            : c
        )
      );

      // Local audit entry
      const auditEntry: ForensicAuditEntry = {
        id: Date.now(),
        entry_id: `AUDIT-HR-${Date.now()}`,
        action: "Evidence Uploaded",
        actor: input.uploaded_by ?? "Officer",
        target_type: "Evidence",
        target_id: newEvidence.evidence_id,
        location: evLocation,
        details: `${input.type} evidence uploaded for ${input.case_id} (${evLocation}, Haryana)`,
        block_hash: newEvidence.blockchain_hash,
        verified: true,
        signature: `SIGNED_HR_POLICE_${evLocation.toUpperCase()}`,
        timestamp: new Date().toISOString(),
      };
      setAuditEntries((prev) => [auditEntry, ...prev]);

      return newEvidence;
    },
    [evidence, cases]
  );

  const addAnnotation = useCallback(
    (caseId: string, text: string, author = "You") => {
      const colors = [
        "var(--accent)",
        "var(--warning)",
        "var(--success)",
        "var(--secondary)",
        "#c084fc",
      ];
      const annotation: BoardAnnotation = {
        id: `ANN-${Date.now()}`,
        author,
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        color: colors[Math.floor(Math.random() * colors.length)],
      };

      annotationsRef.current[caseId] = [
        ...(annotationsRef.current[caseId] ?? []),
        annotation,
      ];

      setBoards((prev) =>
        prev.map((b) =>
          b.case_id === caseId
            ? { ...b, annotations: [...b.annotations, annotation] }
            : b
        )
      );
    },
    []
  );

  return (
    <ForensicContext.Provider
      value={{
        cases,
        evidence,
        officers,
        assignments,
        auditEntries,
        auditLogs: auditEntries,
        boards,
        loading,
        error,
        apiOnline,
        refresh,
        createCase,
        uploadEvidence,
        addAnnotation,
      }}
    >
      {children}
    </ForensicContext.Provider>
  );
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useForensicStore(): ForensicStore {
  const ctx = useContext(ForensicContext);
  if (!ctx) throw new Error("useForensicStore must be used within ForensicProvider");
  return ctx;
}
