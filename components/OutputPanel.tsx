
import React, { useRef, useState } from 'react';
import { ScriptResponse, ScriptScene } from '../types';

interface OutputPanelProps {
  data: ScriptResponse | null;
}

const OutputPanel: React.FC<OutputPanelProps> = ({ data }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [copiedDesigner, setCopiedDesigner] = useState(false);
  const [copiedClient, setCopiedClient] = useState(false);

  // Helper to get the correct verb based on gender
  const getSpeakingVerb = (gender?: 'male' | 'female' | 'group') => {
    if (gender === 'female') return 'تقول';
    if (gender === 'group') return 'يقولون';
    return 'يقول';
  };

  // Full Detailed Content (For Designer / Archive / .txt Download)
  const generateDesignerContent = () => {
    if (!data) return '';
    let textContent = `🎥 Script Title: ${data.scriptTitle || 'Untitled'}\n`;
    textContent += `===================================\n\n`;
    
    data.scenes.forEach((scene) => {
      const verb = getSpeakingVerb(scene.speakerGender);
      textContent += `🔴 المشهد ${scene.sceneNumber} - ${scene.description}\n`;
      textContent += `📍 المكان: ${scene.location}\n`;
      textContent += `🕒 الزمان: ${scene.time}\n`;
      textContent += `👥 الشخصيات: ${scene.characters}\n`;
      textContent += `🎥 التصوير: ${scene.shotType}\n`;
      textContent += `🗣️ ${scene.dialogueSpeaker} ${verb}: "${scene.dialogueText}"\n`;
      textContent += `-----------------------------------\n\n`;
    });
    
    return textContent;
  };

  // Simple Content (For Client) - Description + Dialogue only - CLEAN OUTPUT
  const generateClientContent = () => {
    if (!data) return '';
    let textContent = `🎬 عنوان الإعلان: ${data.scriptTitle || 'بدون عنوان'}\n\n`;
    
    data.scenes.forEach((scene) => {
      const verb = getSpeakingVerb(scene.speakerGender);
      textContent += `🔹 المشهد ${scene.sceneNumber}: ${scene.description}\n`;
      textContent += `🗣️ ${scene.dialogueSpeaker} ${verb}: "${scene.dialogueText}"\n\n`;
    });
    
    return textContent;
  };

  const handleDownloadText = () => {
    if (!data) return;
    const textContent = generateDesignerContent();
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `script-${data.scriptTitle || 'generated'}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleCopyDesigner = async () => {
    if (!data) return;
    const textContent = generateDesignerContent();
    try {
      await navigator.clipboard.writeText(textContent);
      setCopiedDesigner(true);
      setTimeout(() => setCopiedDesigner(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleCopyClient = async () => {
    if (!data) return;
    const textContent = generateClientContent();
    try {
      await navigator.clipboard.writeText(textContent);
      setCopiedClient(true);
      setTimeout(() => setCopiedClient(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  if (!data) {
    return (
      <div className="output-panel-container bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-700 h-full flex flex-col items-center justify-center text-center opacity-70 min-h-[400px]">
        <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center mb-4 animate-pulse">
          <svg className="w-10 h-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-300">في انتظار البيانات...</h3>
        <p className="text-gray-500 mt-2 max-w-sm">
          املأ البيانات في اللوحة اليمنى واضغط على Generate لإنشاء السكريبت.
        </p>
      </div>
    );
  }

  return (
    <div className="output-panel-container bg-gray-800 rounded-2xl border border-gray-700 h-full flex flex-col shadow-2xl relative overflow-hidden">
      
      {/* Header Actions */}
      <div className="p-4 border-b border-gray-700 bg-gray-900/50 flex flex-wrap gap-3 justify-between items-center print-hide">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <span className="text-green-500">✔</span> 
          السكريبت الجاهز
        </h2>
        
        <div className="flex gap-2 flex-wrap">
          <button 
            onClick={handleCopyClient}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
              copiedClient ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
            }`}
          >
            {copiedClient ? (
              <>✔ تم النسخ</>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                نسخ للعميل 💼
              </>
            )}
          </button>

          <button 
            onClick={handleCopyDesigner}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
              copiedDesigner ? 'bg-green-600 text-white' : 'bg-brand-700 text-white hover:bg-brand-600'
            }`}
          >
            {copiedDesigner ? (
              <>✔ تم النسخ</>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
                نسخ للمصمم 🎨
              </>
            )}
          </button>

          <button 
            onClick={handleDownloadText}
            className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2"
            title="تحميل كملف نصي"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4-4m0 0l-4 4m4-4v12" />
            </svg>
            Text
          </button>
          
          <button 
            onClick={handlePrintPdf}
            className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2"
            title="حفظ كـ PDF أو طباعة"
          >
             <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            PDF
          </button>
        </div>
      </div>

      {/* Script Content */}
      <div 
        ref={contentRef} 
        id="printable-content"
        className="output-content p-6 overflow-y-auto custom-scrollbar flex-grow bg-white text-black print:p-0 print:overflow-visible"
      >
        <div className="mb-8 text-center border-b pb-4 border-gray-200">
           <h1 className="text-3xl font-black text-gray-900 mb-2">{data.scriptTitle || 'سكريبت إعلاني'}</h1>
           <div className="flex justify-center gap-4 text-sm text-gray-600 mt-2">
             <span className="bg-gray-100 px-3 py-1 rounded-full border border-gray-300">
               عدد المشاهد: {data.scenes.length}
             </span>
             <span className="bg-gray-100 px-3 py-1 rounded-full border border-gray-300">
               المدة التقريبية: {data.scenes.length * 8} ثانية
             </span>
           </div>
        </div>

        <div className="space-y-8">
          {data.scenes.map((scene, index) => {
            const verb = getSpeakingVerb(scene.speakerGender);
            return (
              <div key={index} className="scene-card border-2 border-gray-800 rounded-xl overflow-hidden shadow-sm break-inside-avoid">
                {/* Scene Header */}
                <div className="scene-header bg-gray-900 text-white p-3 flex justify-between items-center print:bg-gray-200 print:text-black print:border-b print:border-black">
                  <span className="font-bold text-lg">المشهد {scene.sceneNumber}</span>
                  <span className="text-brand-400 font-bold text-sm print:text-black">
                    {scene.description}
                  </span>
                </div>

                {/* Visuals Grid */}
                <div className="visual-grid grid grid-cols-1 md:grid-cols-2 gap-0 border-b-2 border-gray-800">
                  <div className="p-3 border-b md:border-b-0 md:border-l border-gray-300 bg-gray-50">
                    <span className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">المكان (Location)</span>
                    <p className="text-sm font-medium text-gray-900 leading-relaxed">{scene.location}</p>
                  </div>
                  <div className="p-3 bg-gray-50">
                    <span className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">الزمان (Time)</span>
                    <p className="text-sm font-medium text-gray-900">{scene.time}</p>
                  </div>
                </div>

                 {/* Characters & Shot */}
                <div className="visual-grid grid grid-cols-1 md:grid-cols-3 gap-0 border-b-2 border-gray-800">
                   <div className="p-3 md:col-span-2 border-b md:border-b-0 md:border-l border-gray-300 bg-gray-50">
                    <span className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">الشخصيات والملابس</span>
                    <p className="text-sm font-medium text-gray-900 leading-relaxed">{scene.characters}</p>
                  </div>
                  <div className="p-3 bg-gray-50">
                    <span className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">زاوية التصوير</span>
                    <span className="inline-block bg-gray-200 text-gray-800 text-xs px-2 py-1 rounded border border-gray-400 font-bold">
                      {scene.shotType}
                    </span>
                  </div>
                </div>

                {/* Dialogue Section */}
                <div className="p-5 bg-white">
                  <span className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">الحوار (Audio)</span>
                  <div className="relative bg-gray-50 p-4 rounded-r-lg border-r-4 border-brand-500 shadow-sm">
                    <p className="text-lg font-bold text-gray-900 leading-relaxed">
                      <span className="text-brand-700 ml-1">{scene.dialogueSpeaker}</span>
                      <span className="text-gray-500 text-sm ml-1">{verb}:</span>
                      "{scene.dialogueText}"
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CLEAN FOOTER - NO BRANDING OR LINKS */}
        <div className="mt-12 pt-6 border-t border-gray-200 text-center print:mt-6 print:pt-4">
          <p className="text-gray-400 text-sm">
            تم إنشاء هذا السكريبت بواسطة تقنيات الذكاء الاصطناعي
          </p>
        </div>
      </div>
    </div>
  );
};

export default OutputPanel;
