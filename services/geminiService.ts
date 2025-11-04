import { GoogleGenAI } from "@google/genai";
import { Probe, Target, Measurement, Alert } from '../types';

let ai: GoogleGenAI | null = null;

const getAIClient = (): GoogleGenAI => {
    if (!ai) {
        if (!process.env.API_KEY) {
            throw new Error("API_KEY environment variable is not set.");
        }
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
}

export const getGeminiInsights = async (
    prompt: string,
    probes: Probe[],
    targets: Target[],
    measurements: Measurement[],
    alerts: Alert[]
): Promise<string> => {
    try {
        const genAI = getAIClient();
        
        const systemInstruction = `You are an expert network operations analyst AI assistant for a system called 'Distributed Mesh Probe System'. 
        Your purpose is to analyze monitoring data and provide clear, concise insights in Markdown format. 
        The user will ask questions about the system's state. Use the provided context data to answer.
        Current time is ${new Date().toISOString()}.
        When analyzing latency, consider anything above 150ms as high and above 1000ms as a potential packet loss/timeout.`;

        // Summarize context to fit within token limits
        const alertSummary = alerts.length > 0 
            ? alerts.map(a => `- Severity: ${a.severity}, Probe: ${a.probeId}, Message: ${a.message}`).join('\n')
            : 'No active alerts.';
        const probeSummary = probes.map(p => `- ID: ${p.id}, Name: ${p.name}, Status: ${p.status}, Location: ${p.location}`).join('\n');
        const targetSummary = targets.map(t => `- ID: ${t.id}, Address: ${t.address}, Description: ${t.description}`).join('\n');
        
        // Use recent measurements for context
        const recentMeasurements = measurements.slice(-100);
        const measurementSummary = recentMeasurements.map(m => `- Timestamp: ${new Date(m.timestamp).toISOString()}, Probe: ${m.probeId}, Target: ${m.targetId}, Latency: ${m.latencyMs}ms`).join('\n');
        
        const fullPrompt = `
        ## System Context
        ### Active Alerts
        ${alertSummary}

        ### Probes
        ${probeSummary}

        ### Targets
        ${targetSummary}

        ### Recent Measurements (last ${recentMeasurements.length} data points)
        ${measurementSummary}

        ---
        
        ## User Query
        ${prompt}`;

        const response = await genAI.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ parts: [{ text: fullPrompt }] }],
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.2,
                topK: 32,
                topP: 1,
            },
        });
        
        return response.text;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return "Sorry, I encountered an error while analyzing the data. Please check the console for details.";
    }
};