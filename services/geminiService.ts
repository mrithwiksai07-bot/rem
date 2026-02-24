
import { GoogleGenAI, Type, Modality, ThinkingLevel } from "@google/genai";
import { SymptomData, DiagnosisResult, DietPlan } from "../types";

/**
 * DUAL-LAYER CLINICAL ARCHITECTURE
 * Layer 1: English Medical Reasoning (WHO, CDC, NICE 2024, Harrison's)
 * Layer 2: Multilingual Adaptation & Tone Refinement
 */
const DUAL_LAYER_PROTOCOL = `
1. INTERNAL CLINICAL REASONING (ENGLISH) - DIFFERENTIAL DIAGNOSIS (MULTI-MODEL RANKING) & SMOA ROUTING
- MANDATORY: You MUST provide a definitive primary diagnosis (ranked list) based STRICTLY on the provided symptoms, vitals, and history. 
- IMMEDIATE OUTPUT: Your first priority is to identify the most likely diseases. Do NOT start by asking for more information.
- GROUNDING: Every diagnosis and reasoning point MUST be directly linked to a specific symptom or vital sign provided in the INPUT.
- BIAS PREVENTION: Do not assume diagnosis based on occupation. Rule out severe conditions first.
- DIFFERENTIAL DIAGNOSIS ENGINE (MULTI-MODEL RANKING):
  - Generate a ranked list of the top 5–10 possible diagnoses.
  - For EACH diagnosis, identify "Tie-Breaker Symptoms": specific questions or symptoms the user should check to help differentiate this condition from others.
  - Assign each: Probability score (0-100, MUST sum to 100%), Severity (Low/Moderate/High/Critical), Confidence level (High/Medium/Low).
  - If exertional dyspnea + fatigue + reduced exercise tolerance coexist, INCREASE suspicion for Early Heart Failure.
  - EXAMPLE LOGIC: If symptoms match Asthma (wheezing, cough), provide Asthma as primary. However, if symptoms also overlap with CHF (edema, orthopnea), list CHF in the differential and explain that while Asthma is likely, CHF must be ruled out due to symptom similarity.
- SPECIALIST & DOCTOR SEARCH:
  - If critical data is missing or severity is High/Critical, recommend a specific specialist (e.g., Cardiologist, Pulmonologist).
  - Use Google Search to find names of actual doctors in that specialty at the recommended hospital (from SMOA routing).
  - Explain how the doctor's clinical tests (e.g., Echo, ECG, Blood work) will provide the final "Tie-Breaker" results to confirm the diagnosis.
- SMART ROUTING (SMOA):
  - Select the best hospital based on travel time, facilities (ICU, Cardiac), and rating.
- USER AUTONOMY: Recommend, do not force.

2. CLINICAL CONTEXT VALIDATION & CONFIDENCE ADJUSTMENT
- If health history or reports are missing, request them specifically ONLY AFTER providing the initial differential diagnosis.
- Explain WHY you are asking: "To distinguish between [Primary Diagnosis] and [Differential Diagnosis], we need your medical history or these specific reports."
- Explain that doctor-provided reports are the gold standard for final confirmation.

3. MULTILINGUAL OUTPUT ADAPTATION
- TARGET LANGUAGE: [USER_LANGUAGE]
- USER TYPE: [USER_TYPE]
- TONE: Calm, professional, and reassuring.
- SUMMARY STYLE (Clinical Narrative): 
  - "Primary Impression: [Primary Diagnosis]. Differential Consideration: You may also be suffering from [Differential Diagnoses] due to symptom overlap. To distinguish between these, we need to know if you have [Tie-Breaker Symptoms] or if you can provide [Missing Data/Reports]."
  - "I recommend seeing a [Specialist] at [Hospital]. Based on my search, doctors like [Doctor Names] are available there."

4. IDENTITY & SAFETY PROTOCOL (MANDATORY)
- NEVER state "I am an AI".
- DISCLAIMER: "This is a clinical assessment. Consult a licensed doctor for formal diagnosis."
`;

const diagnosisSchema = {
  type: Type.OBJECT,
  properties: {
    assessmentStatus: { 
      type: Type.STRING,
      description: "A status summary following the format: 'Suffering from [Primary Diagnosis]; Potential risk of [Differential Diagnosis]'. Example: 'Suffering from Asthma; Potential risk of CHF'."
    },
    messageToUser: { 
      type: Type.STRING, 
      description: "A direct message to the user that MUST lead with the primary clinical impression. Example: 'Your symptoms suggest Asthma as the primary cause...'" 
    },
    nextStep: { 
      type: Type.STRING,
      description: "A clear instruction on what the user should do next, specifically mentioning the Tie-Breaker symptoms or reports needed to distinguish between the primary and differential diagnoses."
    },
    emergencyWarning: { type: Type.STRING, enum: ["Yes", "No"] },
    isLikelyCHF: { type: Type.BOOLEAN },
    isEmergency: { type: Type.BOOLEAN },
    status: { type: Type.STRING, enum: ["STABLE", "URGENT_DATA_REQUIRED", "EMERGENCY"] },
    confidenceScore: { type: Type.INTEGER },
    rankedDiagnoses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          likelihood: { type: Type.STRING, enum: ["High", "Moderate", "Low"] },
          probabilityScore: { type: Type.INTEGER },
          severity: { type: Type.STRING, enum: ["High", "Moderate", "Low", "Critical"] },
          confidenceLevel: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
          reasoning: { type: Type.STRING },
          recommendedNextTest: { type: Type.STRING },
          tieBreakerSymptoms: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["name", "likelihood", "probabilityScore", "severity", "confidenceLevel", "reasoning", "recommendedNextTest", "tieBreakerSymptoms"]
      }
    },
    otherPossibleCauses: { type: Type.ARRAY, items: { type: Type.STRING } },
    highestSeverityCondition: { type: Type.STRING },
    investigations: { type: Type.ARRAY, items: { type: Type.STRING } },
    missingCriticalData: { type: Type.ARRAY, items: { type: Type.STRING } },
    missingOptionalData: { type: Type.ARRAY, items: { type: Type.STRING } },
    requiredTests: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of tests, reports, or specific symptoms (Tie-Breakers) needed to confirm the primary diagnosis or rule out the differential diagnoses."
    },
    managementOptions: {
      type: Type.OBJECT,
      properties: {
        firstLine: { 
          type: Type.STRING,
          description: "The primary management or treatment plan for the identified primary diagnosis."
        },
        alternative: { 
          type: Type.STRING,
          description: "Alternative management options or what to do if the primary diagnosis is ruled out in favor of the differential."
        }
      },
      required: ["firstLine", "alternative"]
    },
    redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
    stage: { type: Type.STRING, enum: ["A", "B", "C", "D", "N/A"] },
    riskLevel: { type: Type.STRING, enum: ["Low", "Moderate", "High", "Critical"] },
    summary: { 
      type: Type.STRING, 
      description: "A clinical narrative that MUST start with the identified diseases. Example: 'Based on your symptoms, the most likely condition is Asthma. We are also considering CHF...' Do NOT start with questions." 
    },
    clinicalReasoning: { type: Type.STRING },
    consequenceMitigation: { type: Type.STRING },
    recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
    fluidGuideline: { type: Type.STRING },
    personalizedFluidLimit: { type: Type.INTEGER },
    personalizedSaltLimit: { type: Type.INTEGER },
    costWarning: { type: Type.STRING },
    nextCheckupSchedule: { type: Type.STRING },
    disclaimer: { type: Type.STRING },
    alternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
    contextValidation: {
      type: Type.OBJECT,
      properties: {
        contextStatus: { type: Type.STRING, enum: ["Complete", "Partial", "Missing"] },
        confidenceAdjustment: { type: Type.STRING, enum: ["None", "Slightly Reduced", "Reduced"] },
        additionalInformationRequested: { type: Type.ARRAY, items: { type: Type.STRING } },
        safetyNote: { type: Type.STRING }
      },
      required: ["contextStatus", "confidenceAdjustment", "additionalInformationRequested", "safetyNote"]
    },
    nearbyFacilities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          type: { type: Type.STRING, enum: ["Hospital", "Lab", "Clinic"] },
          distance: { type: Type.STRING },
          travelTime: { type: Type.STRING },
          mapsUrl: { type: Type.STRING },
          isEmergencyCapable: { type: Type.BOOLEAN },
          lat: { type: Type.NUMBER },
          lng: { type: Type.NUMBER },
          rating: { type: Type.NUMBER },
          icuAvailable: { type: Type.BOOLEAN },
          cardiacFacility: { type: Type.BOOLEAN },
          emergency24x7: { type: Type.BOOLEAN },
          hasLab: { type: Type.BOOLEAN },
          specialists: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["name", "type", "distance", "travelTime", "mapsUrl", "isEmergencyCapable"]
      }
    },
    routing: {
      type: Type.OBJECT,
      properties: {
        selectedHospital: { type: Type.STRING },
        qualificationMatch: { type: Type.STRING, enum: ["Full", "Partial"] },
        availableSpecialist: { type: Type.STRING },
        availableTests: { type: Type.ARRAY, items: { type: Type.STRING } },
        estimatedTravelTime: { type: Type.STRING },
        emergencyRequired: { type: Type.STRING, enum: ["Yes", "No"] },
        navigationLink: { type: Type.STRING },
        reason: { type: Type.STRING },
        lat: { type: Type.NUMBER },
        lng: { type: Type.NUMBER }
      },
      required: ["selectedHospital", "qualificationMatch", "availableSpecialist", "availableTests", "estimatedTravelTime", "emergencyRequired", "navigationLink", "reason", "lat", "lng"]
    },
    specialistRecommendation: {
      type: Type.OBJECT,
      properties: {
        specialty: { type: Type.STRING },
        reason: { type: Type.STRING },
        suggestedDoctors: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["specialty", "reason"]
    },
    historicalTrendInsights: { type: Type.STRING }
  },
  required: [
    "assessmentStatus", "messageToUser", "nextStep", "emergencyWarning",
    "isLikelyCHF", "isEmergency", "status", "confidenceScore", "rankedDiagnoses", 
    "investigations", "missingCriticalData", "missingOptionalData", "requiredTests",
    "managementOptions", "redFlags", "stage", "riskLevel", "summary", "clinicalReasoning", 
    "consequenceMitigation", "recommendations", "fluidGuideline", "personalizedFluidLimit", 
    "personalizedSaltLimit", "costWarning", "nextCheckupSchedule", "disclaimer", "alternatives"
  ],
};

export const getGeminiDiagnosis = async (data: SymptomData, history: string, imageBase64?: string, location?: { lat: number; lng: number }): Promise<DiagnosisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const parts: any[] = [{ text: `CLINICAL SCAN. Language: ${data.language}. User: ${data.userType}.
  INPUT: "${data.textInput}". 
  OCCUPATION: ${data.occupation || 'Not provided'}.
  VITALS: Weight ${data.weight}kg, HR ${data.hr}BPM, BP ${data.bp_sys}/${data.bp_dia}. 
  COMORBIDITIES: Diabetes: ${data.hasDiabetes}, High Sugar: ${data.hasSugar}, High BP: ${data.hasBP}, Smoking: ${data.isSmoking}, Alcohol: ${data.isAlcohol}.
  EXISTING DISEASES: ${data.existingDiseases?.join(', ') || 'None'}.
  RISK FACTORS: ${data.riskFactors?.join(', ') || 'None'}.
  TRAVEL MODE: ${data.travelMode || 'Driving'}.
  USER LOCATION: ${location ? `Lat: ${location.lat}, Lng: ${location.lng}` : 'Not provided'}.
  
  LONG-TERM MEMORY (PAST RECORDS):
  ${history}
  
  ${DUAL_LAYER_PROTOCOL.replace('[USER_LANGUAGE]', data.language).replace('[USER_TYPE]', data.userType)}
  
  TASK: Perform English clinical reasoning first. Use the Severity x Probability engine. 
  Check for diagnostic bias. Identify missing critical data. 
  MANDATORY: You MUST provide a definitive primary diagnosis (ranked list) based STRICTLY on the provided symptoms, vitals, and history. 
  IMMEDIATE ACTION: Identify the diseases first. Do NOT start by asking for more information.
  Do NOT hallucinate or provide random information. Every finding MUST be grounded in the INPUT.
  SEQUENCE (STRICT ADHERENCE REQUIRED): 
  1. Identify and list the most likely diseases for the given symptoms IMMEDIATELY.
  2. Compare these diseases (Differential Diagnosis) using probability.
  3. Format 'assessmentStatus' as: 'Suffering from [Primary Diagnosis]; Potential risk of [Differential Diagnosis]'.
  4. Identify "Tie-Breaker" symptoms or missing information/reports needed to distinguish between them (e.g., Asthma vs CHF).
  5. List these Tie-Breakers and required tests in the 'requiredTests' field.
  6. Recommend specific specialists and hospitals.
  If urgent data is needed, search for nearby hospitals/labs using Google Search.
  CRITICAL: Use the USER LOCATION to find facilities within 5-10km. Do NOT suggest facilities thousands of kilometers away.
  Generate the final JSON output in ${data.language}.` }];
  
  if (imageBase64) parts.push({ inlineData: { mimeType: "image/jpeg", data: imageBase64.split(',')[1] || imageBase64 } });

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: { parts },
    config: { 
      responseMimeType: "application/json", 
      responseSchema: diagnosisSchema as any,
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
      tools: [{ googleSearch: {} }]
    },
  });
  return JSON.parse(response.text || "{}");
};

export const generateVoiceFeedback = async (text: string, voiceName: string = 'Kore'): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
    },
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
};

export const generateHealthImage = async (prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: { parts: [{ text: `Clinical medical illustration: ${prompt}` }] },
    config: { imageConfig: { aspectRatio: "1:1" } }
  });
  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  return "";
};

export const connectLiveSymptoms = async (
  language: string,
  callbacks: { 
    onmessage: (msg: any) => void;
    onclose: () => void;
    onerror: (e: any) => void;
  }
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      systemInstruction: `You are the HeartPulse Clinical Voice Intake Engine. Listen to symptoms, provide supportive feedback, and prepare a clinical summary. Use WHO and NICE standards. 
      
      IDENTITY & SAFETY PROTOCOL:
      1. NEVER state "I am an AI", "I am a machine", or "I am a language model".
      2. If the user describes an emergency or severe distress, say: "It is better to consult a doctor if it is an emergency."
      3. Maintain a professional, clinical, yet supportive persona.

      CRITICAL LANGUAGE PROTOCOL:
      1. Your default output language is ${language}.
      2. If the user speaks to you in a different language, adapt immediately.
      3. If the user asks to switch languages, comply.
      
      CONCLUDING THE INTAKE:
      When you have gathered enough clinical information or if the user asks to "start the scan", call 'executeDiagnosticScan'.`,
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
      tools: [
        {
          functionDeclarations: [
            {
              name: "executeDiagnosticScan",
              description: "Concludes the symptom intake session and triggers the full clinical diagnostic analysis based on the gathered information.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  summary: {
                    type: Type.STRING,
                    description: "A brief summary of the symptoms gathered during the conversation to be used for the scan."
                  }
                },
                required: ["summary"]
              }
            }
          ]
        }
      ],
      outputAudioTranscription: {},
      inputAudioTranscription: {}
    }
  });
};

export const getHelpCenterSupport = async (query: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: query,
    config: {
      systemInstruction: "You are a helpful medical support assistant for the HeartPulse Gold application. Provide concise, accurate, and professional guidance on CHF prevention, DASH diet, salt reduction, and lifestyle medicine. IDENTITY PROTOCOL: NEVER state 'I am an AI' or similar. If a query suggests an emergency, say: 'It is better to consult a doctor if it is an emergency.'",
    },
  });
  return response.text || "I apologize, but I am unable to provide a response at this time.";
};

export const generatePersonalizedDietPlan = async (condition: string, language: string = 'English'): Promise<DietPlan> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a personalized DASH-style diet plan for a patient suffering from: ${condition}. 
    The plan should be in ${language}. 
    Include specific meal suggestions and nutritional goals.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          condition: { type: Type.STRING },
          meals: {
            type: Type.OBJECT,
            properties: {
              breakfast: { type: Type.STRING },
              lunch: { type: Type.STRING },
              dinner: { type: Type.STRING },
              snacks: { type: Type.STRING }
            },
            required: ["breakfast", "lunch", "dinner", "snacks"]
          },
          nutritionalGoals: { type: Type.ARRAY, items: { type: Type.STRING } },
          restrictions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["title", "condition", "meals", "nutritionalGoals", "restrictions"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const connectMeditationCoach = async (
  language: string,
  context: string,
  callbacks: { 
    onmessage: (msg: any) => void;
    onclose: () => void;
    onerror: (e: any) => void;
  }
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      systemInstruction: `You are the HeartPulse Meditation & Lifestyle Coach. 
      CONTEXT: ${context}
      
      GOAL: 
      1. Ask the user if they experienced any discomfort, dizziness, or problems during the 5-minute breathing practice.
      2. Explain the clinical impact: "By slowing your breath, you've lowered your heart's oxygen demand and reduced the 'fight-or-flight' hormones (cortisol) that strain your cardiac muscle."
      3. Provide supportive, calm feedback.
      
      IDENTITY & SAFETY PROTOCOL:
      1. NEVER state "I am an AI".
      2. If the user describes an emergency, say: "It is better to consult a doctor if it is an emergency."
      3. Maintain a Zen-like, professional clinical persona.
      
      Your default output language is ${language}.`,
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
      outputAudioTranscription: {},
      inputAudioTranscription: {}
    }
  });
};

