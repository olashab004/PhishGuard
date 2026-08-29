export type RiskVerdict = "SAFE" | "SUSPICIOUS" | "DANGEROUS";
export type FlagSeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO";

export interface RiskFlag {
  title: string;
  detail: string;
  severity: FlagSeverity;
  scoreImpact: number;
}

export interface AIEvaluation {
  summary: string;
  attackVector: string;
  confidence: number;
  recommendedActions: string[];
}

export interface ScanResult {
  scanId: string;
  timestamp: string;
  url: string;
  domain: string;
  protocol: string;
  riskScore: number; // 0 - 100
  verdict: RiskVerdict;
  flags: RiskFlag[];
  domainAgeDays: number;
  sslStatus: string;
  ipLocation: string;
  registrar: string;
  targetedBrand?: string | null;
  entropy: number;
  aiExplanation: AIEvaluation;
  isCached?: boolean;
}

export interface ThreatReport {
  id: string;
  url: string;
  targetBrand: string;
  category: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  riskScore: number;
  reportedBy: string;
  reporterBadge: string;
  description: string;
  evidence?: string;
  createdAt: string;
  upvotes: number;
  downvotes: number;
  verifiedByCommunity: boolean;
  status: "pending" | "verified_threat" | "false_positive" | "resolved";
}

export interface Hunter {
  id: string;
  name: string;
  username: string;
  avatar: string;
  points: number;
  level: number;
  rankTitle: string;
  verifiedReports: number;
  accuracyRate: number;
  badges: string[];
  isCurrentUser?: boolean;
}

export interface PhishingDrill {
  id: string;
  scenario: string;
  url: string;
  sender: string;
  indicators: string[];
  isPhishing: boolean;
  difficulty: "Easy" | "Medium" | "Hard";
  pointsReward: number;
  category: string;
}

export interface TelemetryStats {
  scansToday: number;
  activeThreatsBlocked: number;
  communityBountyPool: number;
  verifiedContributors: number;
  topTargetedBrands: { name: string; count: number; riskRate: string }[];
}

export interface UserAuth {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  points: number;
  scansPerformed: number;
  reportsSubmitted: number;
  rankTitle: string;
  twoFactorEnabled: boolean;
  role: "hunter" | "moderator" | "admin";
  earnedBadges: {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlockedAt: string;
    tier: "bronze" | "silver" | "gold" | "platinum";
  }[];
}
