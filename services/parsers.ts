import { AnalysisData, JsonData, VideoScenarioData } from '../types.ts';

const extractSection = (content: string, tagName: string, id?: string): string => {
    const idSelector = id ? ` id="${id}"` : '';
    const regex = new RegExp(`<${tagName}${idSelector}>([\\s\\S]*?)<\\/${tagName}>`, 'i');
    const match = content.match(regex);
    return match ? match[1].trim() : '';
};


const parseKeyValue = (content: string): Record<string, string> => {
    const lines = content.split('\n').filter(line => line.includes(':'));
    const data: Record<string, string> = {};
    lines.forEach(line => {
        const parts = line.split(':');
        const key = parts[0].replace(/-\s*/, '').trim();
        const value = parts.slice(1).join(':').trim();
        data[key] = value;
    });
    return data;
};

export const parseAnalysisResponse = (content: string): AnalysisData => {
    const analysisText = extractSection(content, 'analysis_text');
    const recommendationsContent = extractSection(content, 'recommendations');
    
    const recommendations = parseKeyValue(recommendationsContent);

    return {
        analysisText: analysisText,
        recommendedCodes: {
            action: recommendations['ACTION'] || '',
            expression: recommendations['EXPRESSION'] || '',
            camera: recommendations['CAMERA'] || '',
            environment: recommendations['ENVIRONMENT'] || '',
        },
    };
};

export const parseJsonResponse = (content: string): JsonData => {
    const errorResult = {
        scene_metadata: { duration_seconds: 8, total_frames: 240, frame_rate: 30 },
        product: { error: "Failed to parse" },
        character: { error: "Failed to parse" },
        camera: { error: "Failed to parse" },
        environment: { error: "Failed to parse" },
        action_expression: {
            single_action: { action_code: '', micro_movements: [] },
            single_expression: { expression_code: '', expression_evolution: [] }
        },
        execution: { error: "Failed to parse" }
    };

    let jsonText = '';

    // Priority 1: Find the markdown-fenced JSON block anywhere in the content.
    // This is the most reliable marker.
    const jsonRegex = /```(?:json)?\s*([\s\S]*?)\s*```/;
    const match = content.match(jsonRegex);

    if (match && match[1]) {
        jsonText = match[1].trim();
    } else {
        // Priority 2: If no markdown fence, look for <structured_output> and find a raw JSON object within it.
        const structuredOutput = extractSection(content, 'structured_output');
        if (structuredOutput) {
            const potentialJsonMatch = structuredOutput.match(/{\s*[\s\S]*\s*}/);
            if (potentialJsonMatch && potentialJsonMatch[0]) {
                jsonText = potentialJsonMatch[0].trim();
            }
        } else {
            // Priority 3: If still nothing, look for a raw JSON object in the entire content.
            // This is the last resort as it might pick up other JS objects.
            const potentialJsonMatch = content.match(/{\s*[\s\S]*\s*}/);
            if (potentialJsonMatch && potentialJsonMatch[0]) {
                jsonText = potentialJsonMatch[0].trim();
            }
        }
    }


    if (!jsonText) {
        console.error("Failed to parse JSON: No valid JSON block could be extracted from the response.", content);
        return errorResult;
    }

    try {
        return JSON.parse(jsonText);
    } catch (e) {
        console.error("Failed to parse JSON string:", jsonText, e);
        // For debugging, we can add the raw text to the error object
        (errorResult.product as any).raw_text = jsonText;
        return errorResult;
    }
};


export const parseVideoScenarioResponse = (content: string): VideoScenarioData => {
    return {
        autoDetectionResult: extractSection(content, 'output_section', 'auto_detection_result'),
        videoScript: extractSection(content, 'output_section', 'video_script'),
        framesToVideo: extractSection(content, 'output_section', 'frames_to_video'),
        imagesToVideo: extractSection(content, 'output_section', 'images_to_video'),
        nextSceneProposal: extractSection(content, 'output_section', 'next_scene_proposal'),
    };
};