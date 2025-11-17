export enum WorkflowStep {
    AWAITING_INPUT,
    ANALYZING,
    GENERATING_JSON,
    AWAITING_VIDEO_CONFIRM,
}

export interface ProductImage {
    name: string;
    base64: string;
    type: string;
}

export interface UserSelections {
    action: string;
    expression: string;
    camera: string;
    environment: string;
}

export interface AnalysisData {
    analysisText: string;
    recommendedCodes: UserSelections;
}

export interface JsonData {
    scene_metadata: {
        duration_seconds: number;
        total_frames: number;
        frame_rate: number;
    };
    product: Record<string, any>;
    character: Record<string, any>;
    camera: Record<string, any>;
    environment: Record<string, any>;
    action_expression: {
        single_action: {
            action_code: string;
            micro_movements: string[];
        };
        single_expression: {
            expression_code: string;
            expression_evolution: string[];
        };
    };
    execution: Record<string, any>;
}

export interface VideoScenarioData {
    autoDetectionResult: string;
    videoScript: string;
    framesToVideo: string;
    imagesToVideo: string;
    nextSceneProposal: string;
}

export interface Scene {
    jsonData: JsonData;
    videoScenarioData: VideoScenarioData | null;
}
