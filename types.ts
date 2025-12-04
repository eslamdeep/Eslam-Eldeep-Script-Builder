
export interface ScriptScene {
  sceneNumber: number;
  description: string;
  location: string;
  time: string;
  characters: string;
  shotType: string;
  dialogueSpeaker: string;
  speakerGender: 'male' | 'female' | 'group'; // New field for gender grammar
  dialogueText: string;
}

export interface ScriptResponse {
  generationLog: string; // 🟢 New: Internal process log
  improvementAdvice: string; // 🟢 New: Advice for Eslam
  scenes: ScriptScene[];
  scriptTitle?: string;
}

export enum CharacterStrategy {
  ALL_MIX = 'مزيج شامل (كوكتيل - كل الأنواع في إعلان واحد)',
  DIVERSE_SOLO = 'شخصيات متنوعة (كل مشهد شخصية)',
  SINGLE = 'شخصية واحدة (بطل القصة)',
  MULTIPLE = 'مجموعات (تفاعل جماعي)',
  DUO = 'ثنائي (حوار صديقين)',
  FAMILY = 'عائلة (جو أسري)',
  PRESENTER = 'مذيع / صانع محتوى'
}

export enum ClothingStrategy {
  MODEST = 'ملابس محتشمة (قيم محافظة)',
  MODERN = 'ملابس عصرية (حسب سياق المشهد)'
}

export interface ScriptInputData {
  clientName: string;
  serviceType: string;
  duration: string;
  tone: string;
  extraInfo: string;
  originalBrief: string;
  characterStrategy: CharacterStrategy;
  clothingStrategy: ClothingStrategy;
  connectedScenes: boolean;
  hasVoiceOver: boolean;
  isSaudiMode: boolean;
  isSaidiMode: boolean;
  isSudaneseMode: boolean; // 🇸🇩 New Sudanese Mode
  audioBlob?: Blob | null;
  imageFiles?: File[];
}

export enum ToneType {
  ENTHUSIASTIC = 'حماسي',
  CALM = 'هادي',
  EMOTIONAL = 'عاطفي',
  DRAMATIC = 'درامي',
  CINEMATIC = 'سينمائي',
  COMEDY = 'كوميدي',
  SUSPENSE = 'تشويقي',
  MYSTERY = 'غامض'
}

export enum DurationType {
  SEC_30 = '30 ثانية',
  SEC_45 = '45 ثانية',
  MIN_1 = 'دقيقة واحدة',
  MIN_1_HALF = 'دقيقة ونصف',
  MIN_2 = 'دقيقتين'
}
