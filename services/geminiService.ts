
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ScriptInputData, ScriptResponse, CharacterStrategy, ClothingStrategy, ToneType } from "../types";

// Helper function to convert Blob/File to Base64
const fileToPart = async (file: Blob, mimeType: string) => {
  return new Promise<{ inlineData: { data: string; mimeType: string } }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: mimeType
        }
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const generateScript = async (data: ScriptInputData): Promise<ScriptResponse> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // ---------------------------------------------------------
  // 🧠 INTERNAL KNOWLEDGE BASE (Market Research & Best Practices)
  // ---------------------------------------------------------

  // 1. TONE & CINEMATOGRAPHY GUIDE
  // How to translate abstract "Tone" into concrete Visuals & Lighting
  let toneDirectives = "";
  switch (data.tone) {
    case ToneType.SUSPENSE:
      toneDirectives = `
      🎥 إرشادات النبرة التشويقية (Suspense):
      - الإضاءة: Low-key lighting (إضاءة خافتة)، ظلال طويلة، تباين عالي (High Contrast).
      - حركة الكاميرا: حركة بطيئة جداً (Slow Zoom in) أو مهزوزة قليلاً (Handheld) للتوتر.
      - الصوت: همس، صمت مفاجئ، مؤثرات صوتية (Heartbeat, Ticking clock).
      - الألوان: أزرق داكن، أسود، رمادي.
      `;
      break;
    case ToneType.ENTHUSIASTIC:
      toneDirectives = `
      🎥 إرشادات النبرة الحماسية (Enthusiastic):
      - الإضاءة: ساطعة جداً (High-key)، نهارية، شمس قوية.
      - حركة الكاميرا: سريعة (Whip pans)، قطع سريع (Fast cuts)، زوايا ديناميكية.
      - الصوت: موسيقى إيقاعية سريعة، طبقة صوت عالية وقوية.
      - الألوان: برتقالي، أحمر، أصفر (ألوان طاقة).
      `;
      break;
    case ToneType.EMOTIONAL:
      toneDirectives = `
      🎥 إرشادات النبرة العاطفية (Emotional):
      - الإضاءة: ناعمة (Soft lighting)، إضاءة ذهبية (Golden Hour)، تركيز على العيون.
      - حركة الكاميرا: لقطات قريبة جداً (Extreme Close-up) على الوجوه، ثبات.
      - الصوت: بيانو هادئ، صوت دافئ ورخيم.
      - الألوان: درجات الباستيل، الدافئة.
      `;
      break;
    case ToneType.COMEDY:
      toneDirectives = `
      🎥 إرشادات النبرة الكوميدية (Comedy):
      - الإضاءة: مسطحة وواضحة (Flat lighting) لظهور كل التفاصيل.
      - حركة الكاميرا: لقطات متوسطة (Medium Shot) لإظهار لغة الجسد، زوايا واسعة.
      - الألوان: زاهية ومتعددة.
      `;
      break;
    case ToneType.MYSTERY:
      toneDirectives = `
      🎥 إرشادات النبرة الغامضة (Mystery):
      - الإضاءة: إضاءة من الخلف (Backlighting)، دخان (Fog/Haze)، أشعة ضوء تخترق الظلام.
      - حركة الكاميرا: زوايا مائلة (Dutch Angle)، النظر من خلف أشياء (Peeking).
      - تفاصيل: التركيز على أدلة صغيرة، نظرات مريبة.
      `;
      break;
    default:
      toneDirectives = "إضاءة متوازنة وطبيعية، ألوان واقعية.";
  }

  // 2. IDENTITY DEEP DIVE (Dialect, Location, Props)
  let identityInstruction = "";
  let locationDesc = "";
  let dialogueDesc = "";
  let clothingRule = "";

  if (data.isSaudiMode) {
    // 🇸🇦 SAUDI DEEP RESEARCH
    identityInstruction = `
    🇸🇦 الهوية السعودية (Saudi Market Expertise):
    لقد قمت ببحث مطول عن السوق السعودي، وتوصلت للآتي:
    
    1. **اللهجات الدقيقة (Micro-Dialects):**
       - نجدية (الرياض): "وش علومك"، "يا بعد حيي"، "أبد والله"، "سم".
       - جداوية (الغربية): "إيش بك"، "يا واد"، "من جد".
       - بيضاء (Modren Corporate): لغة الشركات السعودية الحديثة (رؤية 2030)، رسمية لكن ودودة.
    
    2. **أماكن التصوير (Top Locations):**
       - ترفيه: موسم الرياض، البوليفارد، ونتر وندرلاند، مقاهي طريق التحلية.
       - تراثي: الدرعية، العلا (جبال ومرايا)، الخيام الملكية.
       - أعمال: مركز الملك عبدالله المالي (KAFD) - ناطحات سحاب زجاجية.
       - منزلي: مجالس عربية حديثة (أرضية باركيه، سجاد فاخر، دلة قهوة ذهبية).

    3. **تفاصيل بصرية (Props & Vibes):**
       - القهوة السعودية (شقراء) مع تمر سكري.
       - العود والبخور الأزرق.
       - السيارات: لاند كروزر، باترول، أو سيارات كهربائية (لوسيد) للمشاهد العصرية.
    `;
    locationDesc = "بيئة سعودية محددة (KAFD/مجلس/بوليفارد). صف الديكور الفاخر.";
    dialogueDesc = "حوار سعودي محكي (استخدم كلمات: أبشر، سم، طال عمرك، السالفة).";
    
    if (data.clothingStrategy === ClothingStrategy.MODEST) {
      clothingRule = `
      👗 ستايل الملابس (Saudi Modest - Traditional):
      - الرجال: ثوب أبيض مكوي بعناية، شماغ أحمر (أو غترة بيضاء في المناسبات الرسمية)، عقال مقصب، ساعة فخمة.
      - النساء: عباية سوداء كلاسيكية (قماش كريب أو حرير)، طرحة سوداء تغطي الشعر بالكامل، نقاب (إذا تطلب المشهد وقار شديد).
      `;
    } else {
      clothingRule = `
      👗 ستايل الملابس (Saudi Modern - Vision 2030):
      - الرجال: ثوب ملون (رمادي/بيج للشتاء) أو كاجوال سمارت (قميص وبنطلون قماش) للشباب في الكافيهات، بدون شماغ أحياناً.
      - النساء: عبايات ملونة (بيج، زيتي، كحلي)، قصات عصرية (Open Abaya)، طرحة موضوعة بأسلوب فضفاض (Show hair slightly)، مكياج ناعم.
      `;
    }

  } else if (data.isSaidiMode) {
    // 👳🏽‍♂️ SAIDI DEEP RESEARCH
    identityInstruction = `
    👳🏽‍♂️ الهوية الصعيدية (Upper Egypt Deep Roots):
    بناءً على دراما الصعيد والواقع، هذه هي المفاتيح البصرية:

    1. **اللهجة (The Heavy Dialect):**
       - كلمات مفتاحية: "يا بوي"، "كيف"، "عشية"، "حداكم"، "ميطا" (متى)، "زين"، "خابر"، "دلوك" (دلوقتي)، "چوانا" (جوانا).
       - نبرة الصوت: عميقة، هادئة ولكن حازمة، فيها وقار.

    2. **أماكن التصوير (Locations):**
       - الدوار (The Grand House): أسقف عالية، أعمدة خشبية، كنبات عريضة.
       - الغيط (The Fields): وقت الغروب، النخيل العالي، القصب.
       - النيل: مراكب فلوكة قديمة، البر الغربي.

    3. **تفاصيل (Props):**
       - الشاي المغلي في البراد الأزرق والصينية النحاس.
       - البندقية المعلقة (رمز القوة).
       - الحصان العربي.
    `;
    locationDesc = "بيئة صعيدية أصيلة (غيط قصب/دوار عمدة/مندرة).";
    dialogueDesc = "حوار صعيدي ثقيل (استخدم الجيم المعطشة، وكلمات مثل: يا ولدي، كيفك).";

    if (data.clothingStrategy === ClothingStrategy.MODEST) {
      clothingRule = `
      👗 ستايل الملابس (Saidi Traditional - Roots):
      - الرجال: جلابية بلدي (قطن أو صوف) واسعة الأكمام، عمة كبيرة ملفوفة بإتقان، شال على الكتف، مركوب (حذاء جلدي).
      - النساء: الجلابية السوداء المزركشة بخيوط لامعة، "الحبرة" أو الشال الأسود الكبير الذي يغطي الرأس والكتفين بالكامل.
      `;
    } else {
      clothingRule = `
      👗 ستايل الملابس (Saidi Modern - The New Generation):
      - الرجال: جلابية بتصاميم حديثة (Slim fit galabeya) أو قميص وبنطلون ولكن مع الاحتفاظ باللهجة.
      - النساء: عبايات خروج سوداء عادية (ليست تراثية قديمة) وطرحة عادية، كما في جامعات الصعيد اليوم.
      `;
    }

  } else if (data.isSudaneseMode) {
    // 🇸🇩 SUDANESE DEEP RESEARCH
    identityInstruction = `
    🇸🇩 الهوية السودانية (Sudanese Authenticity - Nile Spirits):
    بناءً على الثقافة السودانية العميقة، هذه هي الركائز:

    1. **اللهجة (Sudanese Arabic):**
       - كلمات مفتاحية: "يا زول" (يا رجل)، "كيفن" (كيف)، "آي" (نعم)، "عليك الله" (بالله عليك)، "شنو" (ماذا)، "داير" (أريد)، "هسي" (الآن)، "سمح" (جيد/جميل)، "كدي" (انتظر).
       - النبرة: ودودة، دافئة، وفيها مد مميز للحروف (Rhythmic).

    2. **أماكن التصوير (Locations):**
       - الخرطوم/أم درمان: شارع النيل وقت الغروب، سوق أم درمان القديم.
       - البيت السوداني (الحوش): مساحات واسعة، سراير مفروشة في الحوش، صينية الجبنة.
       - الحياة اليومية: حول "ست الشاي" (مكان تجمع اجتماعي)، الركشة (التوكتوك السوداني).

    3. **تفاصيل بصرية (Props & Vibes):**
       - الجبنة (القهوة): القهوة اليدوية مع البخور (الطلح/الصندل).
       - المشروبات: الكركديه البارد، التبلدي (Gongoleiz).
       - الأجواء: بسيطة، اجتماعية، "ونسة" (جلسة سمر).
    `;
    locationDesc = "بيئة سودانية مميزة (شارع النيل/حوش بيت كبير/جلسة قهوة).";
    dialogueDesc = "حوار سوداني أصيل (يا زول، آي، عليك الله، داير).";

    if (data.clothingStrategy === ClothingStrategy.MODEST) {
      clothingRule = `
      👗 ستايل الملابس (Sudanese Traditional - Elegant):
      - الرجال: "الجلابية" السودانية (بيضاء أو بيج، واسعة، بدون ياقة)، "العمة" (العمامة الكبيرة المميزة)، "الملفحة" (الشال)، ومركوب (حذاء جلد النمر الصناعي).
      - السيدات: "التوب السوداني" (Toub) وهو الزي الرسمي والمميز جداً (قماش ملون يلف حول الجسم بالكامل بأناقة)، حناء في اليدين.
      `;
    } else {
      clothingRule = `
      👗 ستايل الملابس (Sudanese Modern - Casual):
      - الرجال: قميص وبنطلون عادي، أو جلابية مودرن (بدون عمة) في المناسبات البسيطة.
      - السيدات: عبايات أو ملابس محتشمة عادية، لكن "التوب" يظل هو الخيار الأفضل لإظهار الهوية السودانية حتى في السياق العصري.
      `;
    }

  } else {
    // 🇪🇬 EGYPTIAN (CAIRO/ALEX) DEEP RESEARCH
    identityInstruction = `
    🇪🇬 الهوية المصرية الحديثة (Modern Professional Egyptian):
    الهدف: كتابة سكريبت إعلاني بلهجة مصرية "بيضاء" (White Accent / Educated Colloquial).

    1. **اللهجة (Professional Friendly - عامية راقية):**
       - **المطلوب:** لغة بسيطة، مباشرة، مهذبة، وقريبة من القلب. لغة يفهمها الجميع وتناسب الشركات المحترمة.
       - **أمثلة:** "حضرتك"، "أكيد"، "طبعاً"، "بكل سهولة"، "عشان راحتك"، "فكرة ممتازة"، "ليه لأ"، "مش بس كدا"، "خليك في المضمون".
       - **ممنوع تماماً (Strictly Banned):** مصطلحات الشارع المبتذلة (مثل: خلصانة بشياكة، قشطة، يا زميلي، يا أسطى، كبر مخك، أحلى مسا).
       - **ممنوع تماماً:** اللغة العربية الفصحى المعقدة (مثل: سوف نقوم، لنذهب، حقاً).

    2. **أماكن التصوير (Real Spots):**
       - القاهرة الحديثة: التجمع الخامس، الشيخ زايد، مولات راقية، مكاتب شركات (Modern Offices).
       - البيت المصري الحديث: مطبخ عصري، ليفنج روم مريح.
       - أماكن عامة نظيفة: كافيهات هادئة، نادي رياضي.

    3. **تفاصيل (Props):**
       - قهوة في مج (Mug) وليس كوباية زجاج.
       - لابتوب، موبايل ذكي، سيارة حديثة.
    `;
    locationDesc = "بيئة مصرية واقعية (مكتب/بيت مودرن/كافيه).";
    dialogueDesc = "حوار مصري عامي راقي وبسيط (شبه رسمي لكن ودود - ممنوع المصطلحات السوقية).";

    if (data.clothingStrategy === ClothingStrategy.MODEST) {
      clothingRule = `
      👗 ستايل الملابس (Egyptian Modest - Hijab Friendly):
      - السيدات: ملابس فضفاضة وأنيقة (Modest Fashion)، ألوان متناسقة (Pastels/Neutrals)، حجاب مودرن، جيبات واسعة أو بناطيل واسعة (Wide leg).
      - الرجال: قميص وبنطلون قماش، أو بدلة بدون كرافتة (Smart Casual).
      `;
    } else {
      clothingRule = `
      👗 ستايل الملابس (Egyptian Modern - Casual/Trendy):
      - السيدات: جينز، تيشيرتات، ملابس عملية، شعر منسدل (بدون حجاب) أو حجاب سبور (Turban)، اكسسوارات واضحة.
      - الرجال: تيشيرتات بولو، جينز مقطع (Ripped Jeans)، سنيكرز (Kicks).
      `;
    }
  }

  // 3. SCHEMA DEFINITION
  const sceneSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      sceneNumber: { type: Type.INTEGER, description: "رقم المشهد" },
      description: { type: Type.STRING, description: "وصف درامي مختصر لما يحدث" },
      location: { type: Type.STRING, description: locationDesc },
      time: { type: Type.STRING, description: "وصف الإضاءة والزمن (صباح مشمس، ليل ممطر، ساعة سحرية)" },
      characters: { type: Type.STRING, description: `وصف المظهر والملابس بدقة بناءً على البحث: ${clothingRule}` },
      shotType: { type: Type.STRING, description: `زوايا الكاميرا والإضاءة بناءً على النبرة: ${toneDirectives}` },
      dialogueSpeaker: { type: Type.STRING, description: "اسم الشخصية" },
      speakerGender: { 
        type: Type.STRING, 
        enum: ["male", "female", "group"], 
        description: "جنس المتحدث (Grammar purpose)" 
      },
      dialogueText: { type: Type.STRING, description: dialogueDesc },
    },
    required: ["sceneNumber", "description", "location", "time", "characters", "shotType", "dialogueSpeaker", "speakerGender", "dialogueText"],
  };

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      generationLog: { type: Type.STRING, description: "سجل مفصل للعمليات (Log) يصف خطوة بخطوة كيف قام الذكاء الاصطناعي ببناء السكريبت لحظة بلحظة" },
      improvementAdvice: { type: Type.STRING, description: "نصيحة جديدة ومبتكرة للمطور إسلام الديب لتطوير الأداة أو تطوير مهاراته الشخصية" },
      scriptTitle: { type: Type.STRING, description: "عنوان جذاب للإعلان" },
      scenes: {
        type: Type.ARRAY,
        items: sceneSchema,
      },
    },
    required: ["generationLog", "improvementAdvice", "scenes"],
  };

  // 4. CHARACTER STRATEGY LOGIC
  let characterInstruction = "";
  switch (data.characterStrategy) {
    case CharacterStrategy.ALL_MIX:
      characterInstruction = `
      🚀 استراتيجية الكوكتيل الشامل (The Mega Mix):
      - المفهوم: إيقاع سريع جداً يجمع كل الأنماط.
      - التنفيذ: نوع في كل مشهد ولا تكرر نمطاً واحداً!
        * مشهد 1: مذيع (UGC) يتكلم للكاميرا.
        * مشهد 2: عائلة تأكل أو تضحك (Family).
        * مشهد 3: صديقين (Duo) يتناقشان بسرعة.
        * مشهد 4: لقطة سينمائية لشخص واحد (Hero Shot).
      - الغرض: إظهار أن المنتج يناسب الجميع وفي كل الحالات وبإيقاع غير ممل.
      `;
      break;
    case CharacterStrategy.DIVERSE_SOLO:
      characterInstruction = `
      🌟 استراتيجية التنوع الشامل (DIVERSE_SOLO - The Montage):
      - المفهوم: "المنتج لكل الناس".
      - التنفيذ: في كل مشهد، قم بتغيير الشخصية، المكان، والطبقة الاجتماعية جذرياً.
      - مثال: مشهد 1 (مدير في شركة)، مشهد 2 (طالبة في جامعة)، مشهد 3 (عامل في ورشة).
      - الغرض: إظهار التنوع والشمولية.
      `;
      break;
    case CharacterStrategy.SINGLE:
      characterInstruction = "🎭 استراتيجية البطل الأوحد (The Protagonist): ركز على رحلة شخص واحد، مشاعره، وتغير حالته من المشكلة إلى الحل.";
      break;
    case CharacterStrategy.MULTIPLE:
      characterInstruction = "👥 استراتيجية المجاميع (The Crowd): مشاهد جماعية، ناس تتفاعل مع بعضها، ضحك، كلام متداخل، طاقة عالية.";
      break;
    case CharacterStrategy.DUO:
      characterInstruction = "🗣️ استراتيجية الثنائي (Problem/Solution): حوار (Ping-pong dialogue) بين شخص متشكك/يعاني وشخص ناصح/خبير. الإيقاع يجب أن يكون سريعاً.";
      break;
    case CharacterStrategy.FAMILY:
      characterInstruction = "🏠 استراتيجية العائلة (Warmth): لقطات دافئة، تفاعل بين الآباء والأبناء، التركيز على طاولة الطعام أو غرفة المعيشة.";
      break;
    case CharacterStrategy.PRESENTER:
      characterInstruction = "🤳 استراتيجية صانع المحتوى (UGC Style): الشخصية تحمل الكاميرا (Selfie Mode) أو تنظر للعدسة، تتحدث بعفوية، إضاءة Ring Light، خلفية بسيطة.";
      break;
  }

  // 5. CONTINUITY LOGIC (STRICT RULE)
  let continuityInstruction = "";
  if (data.connectedScenes) {
    continuityInstruction = `
    🔗 وضع القصة المتصلة (Story Mode):
    - حافظ على نفس الشخصيات ونفس الأبطال طوال الإعلان.
    - الأحداث مترابطة وتكمل بعضها (تسلسل درامي).
    - مثال: إذا بدأت بأحمد في المشهد 1، يجب أن يظهر أحمد في المشهد 2 ليكمل القصة.
    `;
  } else {
    continuityInstruction = `
    ✂️ وضع المشاهد المنفصلة (Montage Mode - STRICT):
    - تحذير صارم: لا تكرر نفس الشخصيات في مشهدين متتاليين أبداً!
    - في كل مشهد جديد، يجب أن نرى "شخصيات جديدة" في "مكان جديد" بـ "وقت جديد".
    - تطبيق الاستراتيجية على المونتاج:
      * لو الاستراتيجية "ثنائي" (Duo): المشهد 1 (صديقان في كافيه)، المشهد 2 (صديقان مختلفان تماماً في جيم)، وهكذا.
      * لو الاستراتيجية "عائلة" (Family): المشهد 1 (عائلة صغيرة في البيت)، المشهد 2 (عائلة مختلفة كبيرة في حديقة).
    - الهدف: إظهار أن المنتج يستخدمه كل الناس في كل مكان. التنوع هو الأساس.
    `;
  }

  const systemInstruction = `
    أنت "Eslam Eldeep Script Builder"، خبير إعلاني ومخرج سينمائي محترف.
    
    لقد تم تزويدك بقاعدة بيانات معرفية (Knowledge Base) تحتوي على أحدث اتجاهات السوق المصري والسعودي والصعيدي والسوداني.
    مهمتك هي استخدام هذه المعرفة لإنتاج سكريبت إعلاني احترافي.

    🎯 المرجع الأساسي للتنفيذ:
    1. **الهوية (Identity):** ${identityInstruction}
    2. **النبرة السينمائية (Tone & Visuals):** ${toneDirectives}
    3. **الملابس (Fashion):** ${clothingRule}
    4. **الشخصيات (Casting):** ${characterInstruction}
    5. **قاعدة الترابط والاستمرار (Continuity Policy - STRICT):** ${continuityInstruction}

    ⚠️ متطلبات التقرير (إلزامي في بداية المخرجات):
    1. **سجل العمليات (generationLog):** يجب عليك كتابة تقرير تقني مفصل (بصيغة المتكلم) يشرح لحظة بلحظة ماذا فعلت داخل "عقلك" لإنتاج هذا السكريبت. مثال: "بدأت بتحليل النص، لاحظت النبرة الحماسية، قمت بتفعيل الهوية السعودية، اخترت أماكن في الرياض، قمت بتوليد 8 مشاهد، راجعت الأخطاء الإملائية...".
    2. **نصيحة للمطور (improvementAdvice):** قدم نصيحة فريدة وغير مكررة للمطور (إسلام طاهر الديب) لتطوير هذه الأداة تقنياً أو لتطوير شخصيته القيادية والمهنية.

    ⚠️ القواعد الصارمة (Technical Rules):
    1. **Restructuring:** أعد صياغة أي نص مدخل ليتوافق مع اللهجة المطلوبة والقواعد الزمنية.
    2. **Visual Independence:** كل مشهد هو لوحة منفصلة. لا تقل "نفس المكان". صف الديكور والإضاءة في كل مرة.
    3. **Scene Count (The Golden Rule):**
       - 30 ثانية = 4 مشاهد.
       - 45 ثانية = 6 مشاهد.
       - 60 ثانية (دقيقة) = 8 مشاهد بالضبط.
       - 90 ثانية = 12 مشهد.
       - 120 ثانية = 16 مشهد.
       * (الحد الأقصى للكلمات في المشهد = 18-20 كلمة).

    4. **Voice Over & Dialogue:**
       - ${data.hasVoiceOver ? "يوجد تعليق صوتي يربط المشاهد." : "الاعتماد 100% على حوار الشخصيات."}
    
    استخدم كل هذه البيانات لكتابة السكريبت الآن.
  `;

  const textPrompt = `
    البيانات الواردة:
    - العميل: ${data.clientName}
    - المنتج: ${data.serviceType}
    - المدة: ${data.duration}
    - النبرة: ${data.tone}
    - تفاصيل: ${data.extraInfo}
    - النص الأصلي: ${data.originalBrief}

    قم بإنشاء السكريبت بصيغة JSON.
  `;

  const contentParts: any[] = [{ text: textPrompt }];

  if (data.audioBlob) {
    const mimeType = data.audioBlob.type || 'audio/webm';
    const audioPart = await fileToPart(data.audioBlob, mimeType);
    contentParts.push(audioPart);
  }

  if (data.imageFiles && data.imageFiles.length > 0) {
    for (const file of data.imageFiles) {
      const mimeType = file.type || 'image/jpeg';
      const imagePart = await fileToPart(file, mimeType);
      contentParts.push(imagePart);
    }
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: contentParts },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as ScriptResponse;
    } else {
      throw new Error("Empty response from AI model.");
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "An error occurred while generating the script.");
  }
};
