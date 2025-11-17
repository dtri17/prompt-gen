

import React, { useState } from 'react';
import { Scene } from '../types.ts';
import { DownloadIcon } from './icons';

interface Step3VideoScenarioProps {
    scenes: Scene[];
    currentSceneIndex: number;
    onPlanNextScene: () => void;
    onRestart: () => void;
}

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap
            ${active ? 'bg-gray-800 text-purple-300 border-b-2 border-purple-400' : 'text-gray-400 hover:bg-gray-700'}`}
    >
        {children}
    </button>
);

const ContentBlock: React.FC<{ title: string; children: React.ReactNode, isCode?: boolean }> = ({ title, children, isCode=false }) => (
    <div className="mb-6">
        <h4 className="text-lg font-semibold text-purple-300 mb-2">{title}</h4>
        {isCode ? (
             <pre className="bg-gray-900 rounded-md p-4 text-sm text-gray-300 overflow-x-auto ring-1 ring-gray-700 whitespace-pre-wrap" style={{maxHeight: '500px'}}>
                <code>{children}</code>
            </pre>
        ) : (
            <div className="text-gray-300 whitespace-pre-wrap">{children}</div>
        )}
    </div>
);

const extractDescription = (scriptText: string): string => {
    if (!scriptText) return 'N/A';
    const match = scriptText.match(/🎬 KỊCH BẢN \(Visual Description - Tiếng Việt\):\s*([\s\S]*?)(?=\n🎙️ VOICEOVER SCRIPT:)/);
    return match ? match[1].trim() : 'Could not extract description.';
};

const Step3_VideoScenario: React.FC<Step3VideoScenarioProps> = ({ scenes, currentSceneIndex, onPlanNextScene, onRestart }) => {
    const [activeTab, setActiveTab] = useState('script');
    
    const currentScene = scenes[currentSceneIndex];
    if (!currentScene?.videoScenarioData) {
        return <div>Loading scene data...</div>;
    }
    const data = currentScene.videoScenarioData;

    const handleDownloadScript = () => {
        const scene = scenes[currentSceneIndex];
        if (!scene || !scene.videoScenarioData) return;
    
        const { videoScript, framesToVideo, imagesToVideo } = scene.videoScenarioData;
        const jsonDataString = JSON.stringify(scene.jsonData, null, 2);
    
        const markdownContent = `
# Video Script - Scene ${currentSceneIndex + 1}

## 📋 Kịch bản Video & Script
${videoScript}

---

## 🎬 FRAMES TO VIDEO - PHƯƠNG PHÁP 1
${framesToVideo}

---

## 🎬 IMAGES TO VIDEO - PHƯƠNG PHÁP 2
${imagesToVideo}

---

## 📄 JSON Reference
\`\`\`json
${jsonDataString}
\`\`\`
        `.trim();
    
        const blob = new Blob([markdownContent], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `video-script-scene-${currentSceneIndex + 1}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'json':
                return <ContentBlock title="JSON Reference" isCode>{JSON.stringify(currentScene.jsonData, null, 2)}</ContentBlock>;
            case 'detection':
                return <ContentBlock title="Auto-Detection Result" isCode>{data.autoDetectionResult || "No auto-detection was performed."}</ContentBlock>;
            case 'script':
                return <ContentBlock title="Kịch bản Video & Script" isCode>{data.videoScript}</ContentBlock>;
            case 'frames':
                 return <ContentBlock title="Frames to Video Prompts" isCode>{data.framesToVideo}</ContentBlock>;
            case 'images':
                 return <ContentBlock title="Images to Video Prompts" isCode>{data.imagesToVideo}</ContentBlock>;
            case 'next':
                return <ContentBlock title="Next Scene Proposal">{data.nextSceneProposal}</ContentBlock>;
            default:
                return null;
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white">Final Video Scenario - Scene {currentSceneIndex + 1}</h2>
                <p className="text-gray-400 mt-2">All assets for your 8-second video scene have been generated.</p>
            </div>
            
            {scenes.length > 0 && (
                 <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
                    <h3 className="text-xl font-bold text-purple-300 mb-4">Scene Overview</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-700">
                                <tr>
                                    <th scope="col" className="px-4 py-3">Scene</th>
                                    <th scope="col" className="px-4 py-3">Description</th>
                                    <th scope="col" className="px-4 py-3">Action/Expression</th>
                                    <th scope="col" className="px-4 py-3">Camera/Env.</th>
                                </tr>
                            </thead>
                            <tbody>
                                {scenes.map((scene, index) => {
                                    const desc = extractDescription(scene.videoScenarioData?.videoScript || '');
                                    const { jsonData } = scene;
                                    return (
                                        <tr key={index} className={`border-b border-gray-700 hover:bg-gray-700/50 ${index === currentSceneIndex ? 'bg-gray-700' : ''}`}>
                                            <th scope="row" className="px-4 py-4 font-medium text-white whitespace-nowrap">{index + 1}</th>
                                            <td className="px-4 py-4 text-xs">{desc}</td>
                                            <td className="px-4 py-4 text-xs">{jsonData.action_expression.single_action.action_code} / {jsonData.action_expression.single_expression.expression_code}</td>
                                            <td className="px-4 py-4 text-xs">{jsonData.camera.code} / {jsonData.environment.code}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}


            <div className="bg-gray-800 rounded-lg shadow-lg">
                <div className="border-b border-gray-700 px-4">
                    <div className="overflow-x-auto">
                        <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                           <TabButton active={activeTab === 'script'} onClick={() => setActiveTab('script')}>Script</TabButton>
                           <TabButton active={activeTab === 'frames'} onClick={() => setActiveTab('frames')}>Frames to Video</TabButton>
                           <TabButton active={activeTab === 'images'} onClick={() => setActiveTab('images')}>Images to Video</TabButton>
                           <TabButton active={activeTab === 'next'} onClick={() => setActiveTab('next')}>Next Scene</TabButton>
                           <TabButton active={activeTab === 'json'} onClick={() => setActiveTab('json')}>JSON Reference</TabButton>
                           <TabButton active={activeTab === 'detection'} onClick={() => setActiveTab('detection')}>Detection Result</TabButton>
                        </nav>
                    </div>
                </div>
                <div className="p-6">
                    {renderContent()}
                </div>
            </div>

             <div className="flex flex-col md:flex-row items-center justify-center gap-4 pt-8 mt-8 border-t border-gray-700">
                <button onClick={handleDownloadScript} className="w-full md:w-auto inline-flex items-center justify-center py-3 px-8 border border-gray-600 shadow-sm text-sm font-medium rounded-md text-white bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 focus:ring-offset-gray-900 transition-transform hover:scale-105">
                    <DownloadIcon />
                    Download Script
                </button>
                 <button onClick={onRestart} className="w-full md:w-auto inline-flex justify-center py-3 px-8 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-900 transition-transform hover:scale-105">
                    Start New Project
                </button>
                 <button onClick={onPlanNextScene} className="w-full md:w-auto inline-flex justify-center py-3 px-8 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 focus:ring-offset-gray-900 transition-transform hover:scale-105">
                    Plan Next Scene
                </button>
            </div>
        </div>
    );
};

export default Step3_VideoScenario;