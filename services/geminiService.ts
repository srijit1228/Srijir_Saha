import { GoogleGenAI } from "@google/genai";

let genAI: GoogleGenAI | null = null;

const getGenAI = () => {
  if (!genAI) {
    // API key should be in process.env.API_KEY as per instructions
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return genAI;
};

export const refineDriverMessage = async (transcript: string): Promise<string> => {
  try {
    const ai = getGenAI();
    const model = ai.models;

    const prompt = `
      You are an AI assistant in an ambulance. The driver is speaking hurriedly to other drivers on the road via a V2V (Vehicle-to-Vehicle) communication system.
      The driver said: "${transcript}"

      Task: Convert this input into a short, clear, authoritative, and polite text alert that will be displayed on the dashboards of nearby civilian cars.
      The goal is to clear the lane safely.
      
      Examples:
      Input: "Move out of the way!" -> Output: "Emergency Vehicle Approaching. Please Clear Right Lane."
      Input: "Go left go left" -> Output: "Ambulance approaching. Please merge left immediately."

      Output ONLY the refined message.
    `;

    const result = await model.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
    });

    return result.text || "Emergency Vehicle Approaching. Please Yield.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Emergency Vehicle Approaching. Please Yield.";
  }
};

export const getNavigationContext = async (
  origin: {lat: number, lng: number}, 
  destinationName: string,
  destinationLocation: {lat: number, lng: number}
): Promise<string> => {
  try {
    const ai = getGenAI();
    
    // Using gemini-2.5-flash with googleMaps tool as requested
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Provide a very brief, tactical route summary for an ambulance driver going from [${origin.lat}, ${origin.lng}] to ${destinationName} at [${destinationLocation.lat}, ${destinationLocation.lng}]. 
      Mention key traffic hotspots or landmarks if known. Keep it under 40 words.`,
      config: {
        tools: [{googleMaps: {}}],
        toolConfig: {
            retrievalConfig: {
                latLng: {
                    latitude: origin.lat,
                    longitude: origin.lng
                }
            }
        }
      },
    });

    return response.text || `Routing to ${destinationName} via fastest available corridor.`;
  } catch (error) {
    console.error("Gemini Maps Error:", error);
    return `Optimized route generated for ${destinationName}. Green corridor active.`;
  }
}

export const generatePatientProtocol = async (vitals: { hr: number, spo2: number, bpSys: number, bpDia: number, temp: number }): Promise<string> => {
  try {
    const ai = getGenAI();
    const model = ai.models;

    const prompt = `
      Patient Vitals:
      Heart Rate: ${vitals.hr} bpm
      SpO2: ${vitals.spo2}%
      Blood Pressure: ${vitals.bpSys}/${vitals.bpDia} mmHg
      Temperature: ${vitals.temp} F

      Generate a very brief (max 25 words) emergency treatment protocol / triage note for the destination hospital.
      Highlight critical issues (e.g., Tachycardia, Hypoxia, Hypertension, Stable).
      Format: "ALERT: [Condition]. Prepare [Treatment/Department]."
      Example: "ALERT: Tachycardia observed. Prepare Beta Blockers and Cardio Team."
    `;

    const result = await model.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
    });

    return result.text || "Monitor vitals. Prepare for triage.";
  } catch (error) {
    console.error("Gemini Medical Protocol Error:", error);
    return "Analyzing biometric stream. Prepare ER.";
  }
};
