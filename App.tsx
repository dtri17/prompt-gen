import React, { useState, useCallback } from 'react';
import { WorkflowStep, type ProductImage, type AnalysisData, type JsonData, type VideoScenarioData, type UserSelections, type Scene } from './types.ts';
import { runStep0_ValidateInput, runStep1_Analysis, runStep1_RegenerateAnalysis, runStep2_GenerateJson, runStep3_GenerateVideoScenario } from './services/geminiService';
import { parseAnalysisResponse, parseJsonResponse, parseVideoScenarioResponse } from './services/parsers';

import StepIndicator from './components/StepIndicator';
import LoadingOverlay from './components/LoadingOverlay';
import Step0_Input from './components/Step0_Input';
import Step1_Analysis from './components/Step1_Analysis';
import Step2_Json from './components/Step2_Json';
import Step3_VideoScenario from './components/Step3_VideoScenario';

const App: React.FC = () => {
    const [workflowStep, setWorkflowStep] = useState<WorkflowStep>(WorkflowStep.AWAITING_INPUT);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>('');

    // State to hold data between steps
    const [productInfo, setProductInfo] = useState<{ images: ProductImage[], description: string } | null>(null);
    const [rawAnalysisResponse, setRawAnalysisResponse] = useState<string>('');
    const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
    const [scenes, setScenes] = useState<Scene[]>([]);
    const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);

    const handleError = (message: string) => {
        setErrorMessage(message);
        setIsLoading(false);
    };

    const handleStartAnalysis = async (images: ProductImage[], description: string) => {
        setIsLoading(true);
        setErrorMessage('');
        setProductInfo({ images, description });
        try {
            const validationResponse = await runStep0_ValidateInput(images, description);
            
            const analysisResponse = await runStep1_Analysis(images, validationResponse);
            setRawAnalysisResponse(analysisResponse);
            
            const parsedAnalysis = parseAnalysisResponse(analysisResponse);
            setAnalysisData(parsedAnalysis);
            setWorkflowStep(WorkflowStep.ANALYZING);

        } catch (error) {
            handleError("Failed during the analysis step. Please try again.");
            console.error(error);
        }
        setIsLoading(false);
    };

    const handleGenerateJson = async (selections: UserSelections) => {
        if (!productInfo || !rawAnalysisResponse) return handleError("Product information or analysis data is missing.");
        setIsLoading(true);
        setErrorMessage('');
        try {
            const jsonResponse = await runStep2_GenerateJson(rawAnalysisResponse, selections);
            const parsedJson = parseJsonResponse(jsonResponse);

            if (currentSceneIndex === scenes.length) {
                // Adding a brand new scene
                const newScene: Scene = { jsonData: parsedJson, videoScenarioData: null };
                setScenes(prevScenes => [...prevScenes, newScene]);
            } else {
                // Updating an existing scene (because user went back from Step 2 to 1)
                setScenes(prevScenes => {
                    const updatedScenes = [...prevScenes];
                    updatedScenes[currentSceneIndex].jsonData = parsedJson;
                    // Invalidate the old video scenario since the JSON has changed
                    updatedScenes[currentSceneIndex].videoScenarioData = null; 
                    return updatedScenes;
                });
            }

            setWorkflowStep(WorkflowStep.GENERATING_JSON);

        } catch (error) {
            handleError("Failed to generate the JSON. Please try again.");
            console.error(error);
        }
        setIsLoading(false);
    };
    
    const handleGenerateVideoScenario = async () => {
        const currentJsonData = scenes[currentSceneIndex]?.jsonData;
        if (!productInfo || !currentJsonData) return handleError("Product information or JSON data is missing.");
        
        setIsLoading(true);
        setErrorMessage('');
        try {
            const videoResponse = await runStep3_GenerateVideoScenario(productInfo.images, JSON.stringify(currentJsonData, null, 2));
            const parsedVideoData = parseVideoScenarioResponse(videoResponse);

            setScenes(prevScenes => {
                const updatedScenes = [...prevScenes];
                updatedScenes[currentSceneIndex].videoScenarioData = parsedVideoData;
                return updatedScenes;
            });

            setWorkflowStep(WorkflowStep.AWAITING_VIDEO_CONFIRM);
        } catch (error) {
            handleError("Failed to generate the video scenario. Please try again.");
            console.error(error);
        }
        setIsLoading(false);
    };

    const handlePlanNextScene = async () => {
        const latestScene = scenes[scenes.length - 1];
        if (!latestScene?.videoScenarioData?.nextSceneProposal) {
            return handleError("Could not find a proposal for the next scene.");
        }
        setIsLoading(true);
        setErrorMessage('');
        try {
            const previousJsonString = JSON.stringify(latestScene.jsonData, null, 2);
            const analysisResponse = await runStep1_RegenerateAnalysis(previousJsonString, latestScene.videoScenarioData.nextSceneProposal);
            setRawAnalysisResponse(analysisResponse);
            
            const newParsedAnalysis = parseAnalysisResponse(analysisResponse);
            setAnalysisData(newParsedAnalysis);
            
            setCurrentSceneIndex(scenes.length);
            setWorkflowStep(WorkflowStep.ANALYZING);
            
        } catch (error) {
            handleError("Failed to plan the next scene. Please try again.");
            console.error(error);
        }
        setIsLoading(false);
    };

    const handleGoBackToAnalysis = () => {
        setWorkflowStep(WorkflowStep.ANALYZING);
    };

    const handleRestart = () => {
        setWorkflowStep(WorkflowStep.AWAITING_INPUT);
        setProductInfo(null);
        setRawAnalysisResponse('');
        setAnalysisData(null);
        setScenes([]);
        setCurrentSceneIndex(0);
        setIsLoading(false);
        setErrorMessage('');
    };

    const renderCurrentStep = () => {
        const currentJsonData = scenes[currentSceneIndex]?.jsonData;
        const currentVideoScenarioData = scenes[currentSceneIndex]?.videoScenarioData;
        
        switch (workflowStep) {
            case WorkflowStep.AWAITING_INPUT:
                return <Step0_Input onStart={handleStartAnalysis} />;
            case WorkflowStep.ANALYZING:
                return analysisData ? <Step1_Analysis data={analysisData} onConfirm={handleGenerateJson} /> : null;
            case WorkflowStep.GENERATING_JSON:
                return currentJsonData ? <Step2_Json data={currentJsonData} onConfirm={handleGenerateVideoScenario} onBack={handleGoBackToAnalysis} /> : null;
            case WorkflowStep.AWAITING_VIDEO_CONFIRM:
                return currentVideoScenarioData ? <Step3_VideoScenario scenes={scenes} currentSceneIndex={currentSceneIndex} onPlanNextScene={handlePlanNextScene} onRestart={handleRestart} /> : null;
            default:
                return <Step0_Input onStart={handleStartAnalysis} />;
        }
    };
    
    const getCurrentStepIndex = () => {
      switch (workflowStep) {
        case WorkflowStep.AWAITING_INPUT: return 0;
        case WorkflowStep.ANALYZING: return 1;
        case WorkflowStep.GENERATING_JSON: return 2;
        case WorkflowStep.AWAITING_VIDEO_CONFIRM: return 3;
        default: return 0;
      }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-900 text-gray-200 font-sans">
            {isLoading && <LoadingOverlay />}
            <header className="bg-gray-800 p-4 border-b border-gray-700 shadow-lg sticky top-0 z-10">
                <div className="max-w-6xl mx-auto flex flex-col items-center">
                  <h1 className="text-2xl font-bold text-center text-purple-400 mb-4">
                    Video Script Co-pilot <span className="text-sm font-normal text-gray-400 ml-2">v1.0.0</span>
                  </h1>
                  <StepIndicator currentStep={getCurrentStepIndex()} />
                </div>
            </header>

            <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8">
                {errorMessage && (
                    <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-6" role="alert">
                        <strong className="font-bold">Error: </strong>
                        <span className="block sm:inline">{errorMessage}</span>
                    </div>
                )}
                {renderCurrentStep()}
            </main>
        </div>
    );
};

export default App;