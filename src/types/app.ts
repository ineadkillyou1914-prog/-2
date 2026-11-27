export type DisguiseMode = "calculator" | "notes" | "converter" | "pdf";

export type LockoutDuration = "4h" | "6h" | "12h" | "24h" | "permanent";

export type ThemeMode =
  | "dark"
  | "light"
  | "midnight"
  | "charcoal"
  | "emerald-night"
  | "violet-dusk"
  | "amber-obsidian"
  | "rosewood"
  | "arctic-mist"
  | "sepia-paper"
  | "auto";

export type BubbleStyle =
  | "smooth"
  | "flat"
  | "glass"
  | "outline"
  | "compact"
  | "minimal"
  | "neon-edge"
  | "soft-pill"
  | "monolith";

export type AccentPreset =
  | "sapphire"
  | "emerald"
  | "amber"
  | "crimson"
  | "indigo"
  | "teal"
  | "violet"
  | "rose"
  | "cyan"
  | "slate";

export type FontChoice =
  | "ibm-plex"
  | "readex"
  | "cairo"
  | "tajawal"
  | "almarai"
  | "amiri"
  | "kufi"
  | "changa"
  | "messiri"
  | "mada"
  | "naskh"
  | "rubik"
  | "vazirmatn"
  | "jakarta"
  | "outfit"
  | "dmsans"
  | "manrope"
  | "playfair"
  | "cormorant"
  | "sora"
  | "firacode";

export type ChatBackgroundPreset =
  | "default"
  | "obsidian"
  | "abyss"
  | "grid"
  | "sand"
  | "sage"
  | "rose"
  | "aurora"
  | "dunes"
  | "graphite"
  | "custom-media";

export interface CustomBackgroundMedia {
  kind: "image" | "video";
  url: string;
  name?: string;
  dim?: number; // 0..0.85 contrast scrim opacity
  source?: "app" | "studio";
}

export type PresenceRule = "everyone" | "contacts" | "nobody";
export type GroupPrivacyRule = "everyone" | "contacts" | "approval_required" | "nobody";

export interface UserProfile {
  id: string;
  name: string;
  nickname: string;
  username: string;
  avatar: string;
  bio: string;
  whoCanSeeMe: PresenceRule;
  whoCanAddToGroups: GroupPrivacyRule;
  inviteLink: string;
  qrPayload: string;
  barcodeValue: string;
  fingerprint: string;
}

export interface StealthConfig {
  isSecretConfigured: boolean;
  disguise: DisguiseMode;
  secretCode: string;
  maxAttempts: number; // 1..10
  lockoutDuration: LockoutDuration;
  failedAttempts: number;
  lockedUntil: number | null; // timestamp ms, or -1 for permanent
  customAppName?: string;
  customAppIconId?: string;
  intrusionLogs: Array<{
    id: string;
    timestamp: number;
    enteredHint: string;
    disguise: DisguiseMode;
    result: "blocked_silent" | "lockout_triggered" | "unlocked";
  }>;
}

export interface ThemeCustomOverrides {
  sentBg?: string;
  sentText?: string;
  recvBg?: string;
  recvText?: string;
  scrimOpacity?: number; // 0..0.85
  blurPx?: number; // 0..14
  patternOpacity?: number; // 0..1
  bubbleStyle?: BubbleStyle;
}

export interface AppearanceConfig {
  theme: ThemeMode;
  bubbleStyle: BubbleStyle;
  chatBackground: ChatBackgroundPreset;
  customBackgroundMedia?: CustomBackgroundMedia | null;
  chatThemeId?: string;
  chatThemeOverrides?: ThemeCustomOverrides;
  favoriteThemeIds?: string[];
  accent: AccentPreset;
  font: FontChoice;
  fontSize: "sm" | "md" | "lg" | "xl";
  memoryIsolation: boolean;
  readReceiptsEnabled: boolean;
  stealthReadGlobal: boolean;
  autoArchiveStories: boolean;
  showDeletedMessages: boolean;
}

export interface GroupMember {
  id: string;
  name: string;
  username: string;
  avatar: string;
  role: "admin" | "member";
  restrictedReactions?: boolean;
  mutedSending?: boolean;
  restrictedMedia?: boolean;
}

export interface Contact {
  id: string;
  name: string;
  nickname: string; // كنية الصديق
  myNicknameInChat?: string; // كنيتك داخل هذه المحادثة
  username: string; // e.g. @sultan.m
  avatar: string;
  bio: string;
  status: "online" | "offline";
  lastSeen: number;
  verifiedFingerprint: string;
  inviteCode: string;
  presenceVisibility: "allow" | "hide";
  isPinned?: boolean;
  isMuted?: boolean;
  isCloseFriend?: boolean;
  isEphemeralRoom?: boolean;
  ephemeralExpiresAt?: number;
  isBanned?: boolean;
  unreadCount?: number;
  // Per-chat customization & hidden vault controls
  customBackground?: ChatBackgroundPreset;
  customBackgroundMedia?: CustomBackgroundMedia | null;
  customChatThemeId?: string;
  customThemeOverrides?: ThemeCustomOverrides;
  customBubbleStyle?: BubbleStyle;
  isHidden?: boolean;
  hiddenPasscode?: string;
  stealthReadMode?: boolean;
  isSelfChat?: boolean;
  isUserCreated?: boolean;
  // Group & channel chat fields
  isGroup?: boolean;
  groupType?: "group" | "channel";
  groupDescription?: string;
  groupMembers?: GroupMember[];
  groupAdminOnlyMessages?: boolean;
  groupReactionsLocked?: boolean;
  groupMediaLocked?: boolean;
}

export interface GroupInvite {
  id: string;
  groupName: string;
  groupDescription: string;
  groupAvatar: string;
  invitedByName: string;
  invitedByUsername: string;
  isKnownContact: boolean;
  membersCount: number;
  receivedAt: number;
}

export interface ContactRequest {
  id: string;
  name: string;
  username: string;
  avatar: string;
  method: "qr" | "barcode" | "invite_link" | "username";
  requestedAt: number;
}

export type MessageKind =
  | "text"
  | "image"
  | "video"
  | "audio"
  | "file"
  | "location"
  | "gift"
  | "sticker"
  | "gif";

export interface MessageAttachment {
  name: string;
  sizeBytes: number;
  mimeType: string;
  url: string;
  durationSec?: number;
  width?: number;
  height?: number;
  qualityLabel?: string;
  isEditedCopy?: boolean;
  trimStartSec?: number;
  trimEndSec?: number;
}

export interface MessageReaction {
  emoji: string;
  count: number;
  byMe: boolean;
}

export interface GifCardData {
  id: string;
  title: string;
  symbol: string;
  animType: "pulse" | "bounce" | "spin" | "float";
  palette: string;
}

export interface ChatMessage {
  id: string;
  contactId: string;
  sender: "me" | "them";
  senderName?: string;
  senderAvatar?: string;
  kind: MessageKind;
  text: string;
  timestamp: number;
  attachment?: MessageAttachment;
  location?: {
    lat: number;
    lng: number;
    label?: string;
    accuracy?: number;
  };
  giftType?: { id: string; title: string; symbol: string; note?: string };
  gifData?: GifCardData;
  gifUrl?: string;
  gifTitle?: string;
  stickerUrl?: string;
  reactions?: MessageReaction[];
  replyToId?: string;
  forwardedFrom?: string;
  editedAt?: number;
  editedByAdmin?: boolean;
  starred?: boolean;
  deletedScope?: "none" | "me" | "recipient" | "everyone";
  selfDestructAt?: number;
  selfDestructSeconds?: number;
  scheduledFor?: number;
  readByMeSilently?: boolean;
  tags?: string[];
  e2eeCiphertext?: string;
  e2eeIv?: string;
  e2eeHash?: string;
}

export interface StoryItem {
  id: string;
  contactId: string; // "me" or contact id
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  kind: "image" | "video" | "text";
  mediaUrl?: string;
  caption: string;
  bgGradient?: string;
  textColor?: string;
  overlayPosition?: "top" | "center" | "bottom";
  mentions?: string[]; // mentioned contact IDs or "me"
  createdAt: number;
  expiresAt: number;
  archived: boolean;
  viewsCount: number;
}

export type NoteAudienceType = "mutuals" | "close_friends" | "custom";

export interface TempNote {
  noteId: string;
  userId: string; // "me" or contact id
  content: string; // up to 1000 chars
  mentions: string[]; // array of user IDs mentioned
  audienceType: NoteAudienceType;
  allowedUserIds: string[]; // used when audienceType === "custom"
  createdAt: number;
  updatedAt: number;
  expiresAt: number; // createdAt + 24 * 60 * 60 * 1000
}

export interface MentionNotification {
  id: string;
  sourceType: "note" | "story";
  sourceId: string;
  fromUserId: string;
  fromName: string;
  fromUsername: string;
  fromAvatar: string;
  toUserId: string;
  preview: string;
  createdAt: number;
  read: boolean;
}

export interface CallRecord {
  id: string;
  contactId: string;
  contactName: string;
  contactUsername: string;
  contactAvatar: string;
  type: "voice" | "video";
  direction: "outgoing" | "incoming" | "missed";
  durationSec: number;
  timestamp: number;
  sasCode: string;
}

export interface ManonScanReport {
  scanId: string;
  scanType: "manual" | "periodic_30m";
  timestamp: number;
  checks: Array<{
    id: string;
    category: string;
    status: "passed" | "warning" | "patched";
    detail: string;
  }>;
  aiSummary: string;
  aiRecommendations: string[];
}

export interface ManonChatEntry {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: number;
  attachment?: {
    name: string;
    mimeType: string;
    sizeBytes: number;
    kind: "doc" | "audio";
    audioUrl?: string;
    durationSec?: number;
  };
  audioReplyUrl?: string;
  ethicsApproved?: boolean;
}

export type ManonVoiceName = "Kore" | "Charon" | "Fenrir" | "Puck" | "Zephyr";
export type ManonVoiceTone = "firm" | "calm" | "energetic" | "forensic";
export type ManonVoiceStyle = "architect" | "mentor" | "analyst" | "tactical";
export type ManonVoicePersonaId =
  | "sage"
  | "warrior"
  | "technician"
  | "mentor"
  | "forensic";

export interface ManonVoiceConfig {
  personaId?: ManonVoicePersonaId;
  voiceName: ManonVoiceName;
  model: "gemini-3.8-flash-lite-tts" | "gemini-3.8-flash-tts";
  tone: ManonVoiceTone;
  style: ManonVoiceStyle;
  speechRate: number; // 0.8 - 1.3
  voicePitch: number; // 0.7 - 1.4
  autoSpeak: boolean;
  liveConversation: boolean;
}

export interface ManonInputChannelsConfig {
  voiceEnabled: boolean;
  textEnabled: boolean;
  touchEnabled: boolean;
  onDemandVoiceStreaming: boolean;
  voiceSensitivity: "high" | "balanced" | "low";
  sanitizeTextInputs: boolean;
  hapticFeedback: boolean;
  shadowModeEnabled: boolean;
  graduatedResponseEnabled: boolean;
  autoPatchEnabled: boolean;
  weeklyGitHubCompare: boolean;
}

export interface ManonAutoPatchRecord {
  id: string;
  title: string;
  category: "security" | "technical" | "performance" | "syntax";
  severity: "critical" | "high" | "medium" | "low";
  targetModule: string;
  githubReference: string;
  issueFound: string;
  beforeSnippet: string;
  patchedSnippet: string;
  status: "shadow_verified" | "applied";
  efficiencyScore: number;
  timestamp: number;
}

export interface ManonDefensiveDecision {
  id: string;
  channel: "voice" | "text" | "touch" | "network" | "code";
  stage:
    | "monitor"
    | "rate_limit"
    | "verify"
    | "block"
    | "auto_patch"
    | "sandbox_dry_run";
  title: string;
  detail: string;
  target: string;
  autoApplied: boolean;
  timestamp: number;
}

export interface ManonPenTestSimResult {
  id: string;
  scenarioId: string;
  scenarioTitle: string;
  payload: string;
  graduatedStages: Array<{
    stage: "monitor" | "rate_limit" | "sandbox_dry_run" | "auto_patch";
    label: string;
    passed: boolean;
    detail: string;
    durationMs: number;
  }>;
  autoPatchGenerated?: ManonAutoPatchRecord;
  efficiencyScore: number;
  blockedOnFirstAttempt: boolean;
  verdict: string;
  timestamp: number;
}

export interface ManonIntelItem {
  id: string;
  title: string;
  source: "GitHub" | "Web Security" | "Tech Policy";
  url: string;
  category: "offensive_tool" | "countermeasure" | "advisory" | "policy_news";
  threatSummary: string;
  countermeasureSummary: string;
  countermeasureRule?: string;
  stars?: number;
  discoveredAt: number;
}

export interface ManonAttackerMemory {
  id: string;
  signatureKey: string;
  vectorName: string;
  sampleSnippet: string;
  firstSeenAt: number;
  lastSeenAt: number;
  hitCount: number;
  autoBlockedCount: number;
  countermeasureTitle: string;
  countermeasureCode: string;
  severity: "critical" | "high" | "medium";
}

export interface ManonRewardEntry {
  id: string;
  reason: string;
  points: number;
  category: "task" | "skill" | "defense_major";
  timestamp: number;
}

export interface ManonTelemetryPoint {
  timeLabel: string;
  networkActivity: number;
  threatsDetected: number;
  attacksBlocked: number;
  immunityIndex: number;
  timestamp: number;
}

export interface DeveloperAuditEntry {
  id: string;
  action:
    | "app_disabled"
    | "app_enabled"
    | "stories_cleared"
    | "auto_patch"
    | "pentest_sim";
  actor: string;
  detail: string;
  timestamp: number;
}

export interface DeveloperControlState {
  isAppTemporarilyDisabled: boolean;
  disabledReason: string;
  disabledAt: number | null;
  autoRecoveryAt?: number | null;
  autoRecoveryMinutes?: number;
  auditLog: DeveloperAuditEntry[];
}

export interface ManonImmuneState {
  rewardPoints: number;
  ethicsComplianceScore: number;
  learnedSkillsCount: number;
  thwartedAttacksCount: number;
  immunityIndex: number;
  lastWeeklySyncAt: number;
  nextWeeklySyncAt: number;
  lastAutoPatchScanAt?: number;
  intelItems: ManonIntelItem[];
  groundingSources: Array<{ title: string; uri: string }>;
  attackerMemory: ManonAttackerMemory[];
  autoPatches: ManonAutoPatchRecord[];
  defensiveDecisions: ManonDefensiveDecision[];
  rewardLog: ManonRewardEntry[];
  telemetrySeries: ManonTelemetryPoint[];
}

export interface DefenderDomIncident {
  id: string;
  timestamp: number;
  vector: string;
  tagName: string;
  snippet: string;
  actionTaken: string;
  severity: "critical" | "high" | "medium";
}

export interface DefenderHashRecord {
  id: string;
  messageId: string;
  preview: string;
  expectedHash: string;
  computedHash: string;
  status: "verified" | "tampered";
  timestamp: number;
}

export interface CleanRoomSandboxEvent {
  id: string;
  targetEndpoint: string;
  headersValidated: boolean;
  strippedCount: number;
  strippedPatterns: string[];
  latencyMs: number;
  status: "isolated_ok" | "blocked";
  timestamp: number;
}

export interface ManonDefenderState {
  isMonitoring: boolean;
  obfuscationActive: boolean;
  obfuscationKeyId: string;
  obfuscationTriggeredAt: number | null;
  obfuscationReason: string | null;
  totalMutationsScanned: number;
  blockedInjectionsCount: number;
  verifiedHashesCount: number;
  tamperAttemptsCount: number;
  lastSweepAt: number;
  incidents: DefenderDomIncident[];
  hashLogs: DefenderHashRecord[];
  sandboxProxiedCount: number;
  sandboxStrippedCount: number;
  sandboxEvents: CleanRoomSandboxEvent[];
}

export interface NoteAttachmentImage {
  id: string;
  name: string;
  dataUrl: string;
  addedAt: number;
}

export interface NoteChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export type NoteCategory = "عمل" | "شخصي" | "مهام" | "أفكار";

export interface NoteItem {
  id: string;
  title: string;
  body: string;
  category: NoteCategory;
  pinned: boolean;
  images: NoteAttachmentImage[];
  checklist: NoteChecklistItem[];
  createdAt: number;
  updatedAt: number;
}

export interface WeatherDailyItem {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  apparentMax: number;
  apparentMin: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  precipitationSum: number;
  precipitationProbMax: number;
  windSpeedMax: number;
}

export interface WeatherHourlyItem {
  time: string;
  temperature: number;
  humidity: number;
  precipitationProb: number;
  weatherCode: number;
  windSpeed: number;
}

export interface WeatherPayload {
  location: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
    elevation: number;
    timezone: string;
    timezoneAbbr: string;
  };
  current: {
    time: string;
    temperature: number;
    apparentTemperature: number;
    humidity: number;
    isDay: boolean;
    precipitation: number;
    weatherCode: number;
    cloudCover: number;
    pressure: number;
    windSpeed: number;
    windDirection: number;
  } | null;
  today: WeatherDailyItem | null;
  pastWeek: WeatherDailyItem[];
  upcomingWeek: WeatherDailyItem[];
  hourlyNext24: WeatherHourlyItem[];
  fetchedAt: number;
}

export type ReleaseUpdateMode = "silent" | "optional" | "force";

export interface PlayStoreTwaConfig {
  packageName: string;
  hostUrl: string;
  sha256Fingerprints: string[];
  appName: string;
  shortName: string;
  themeColor: string;
  backgroundColor: string;
}

export interface ReleaseHistoryItem {
  version: string;
  buildNumber: number;
  updateMode: ReleaseUpdateMode;
  releaseNotes: string;
  publishedAt: number;
}

export interface AppReleaseConfig {
  version: string;
  buildNumber: number;
  minSupportedBuild: number;
  updateMode: ReleaseUpdateMode;
  releaseNotes: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  announcementBanner: string;
  playStore: PlayStoreTwaConfig;
  updatedAt: number;
  history: ReleaseHistoryItem[];
}

