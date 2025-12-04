
import React, { useState, useRef } from 'react';
import { ScriptInputData, ToneType, CharacterStrategy, ClothingStrategy } from '../types';

interface InputPanelProps {
  onSubmit: (data: ScriptInputData) => void;
  isLoading: boolean;
}

const InputPanel: React.FC<InputPanelProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<ScriptInputData>({
    clientName: '',
    serviceType: '',
    duration: '60 ثانية',
    tone: ToneType.ENTHUSIASTIC,
    extraInfo: '',
    originalBrief: '',
    characterStrategy: CharacterStrategy.DIVERSE_SOLO,
    clothingStrategy: ClothingStrategy.MODERN,
    connectedScenes: false,
    hasVoiceOver: false,
    isSaudiMode: false,
    isSaidiMode: false,
    isSudaneseMode: false,
    audioBlob: null,
    imageFiles: []
  });

  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    
    // Handle specific mode toggles to ensure exclusivity
    if (name === 'isSaudiMode') {
      setFormData(prev => ({ 
        ...prev, 
        isSaudiMode: finalValue as boolean,
        isSaidiMode: finalValue ? false : prev.isSaidiMode,
        isSudaneseMode: finalValue ? false : prev.isSudaneseMode
      }));
    } else if (name === 'isSaidiMode') {
      setFormData(prev => ({ 
        ...prev, 
        isSaidiMode: finalValue as boolean,
        isSaudiMode: finalValue ? false : prev.isSaudiMode,
        isSudaneseMode: finalValue ? false : prev.isSudaneseMode
      }));
    } else if (name === 'isSudaneseMode') {
      setFormData(prev => ({ 
        ...prev, 
        isSudaneseMode: finalValue as boolean,
        isSaudiMode: finalValue ? false : prev.isSaudiMode,
        isSaidiMode: finalValue ? false : prev.isSaidiMode
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: finalValue }));
    }
  };

  const handleClothingChange = (strategy: ClothingStrategy) => {
    setFormData(prev => ({ ...prev, clothingStrategy: strategy }));
  };

  // --- Audio Recording Logic ---
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setFormData(prev => ({ ...prev, audioBlob: blob }));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerIntervalRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("لا يمكن الوصول للميكروفون. تأكد من السماح للصلاحيات.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
  };

  const handleDeleteAudio = () => {
    setFormData(prev => ({ ...prev, audioBlob: null }));
  };

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, audioBlob: e.target.files![0] }));
    }
  };

  // --- Image Upload Logic ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFormData(prev => ({
        ...prev,
        imageFiles: [...(prev.imageFiles || []), ...newFiles]
      }));
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      imageFiles: prev.imageFiles?.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Determine button gradient based on mode
  const getSubmitButtonClass = () => {
    if (isLoading) return 'bg-gray-700 text-gray-400 cursor-not-allowed';
    if (formData.isSaudiMode) return 'bg-gradient-to-r from-emerald-700 to-emerald-500 hover:from-emerald-600 hover:to-emerald-400 text-white shadow-emerald-900/50';
    if (formData.isSaidiMode) return 'bg-gradient-to-r from-orange-800 to-orange-600 hover:from-orange-700 hover:to-orange-500 text-white shadow-orange-900/50';
    if (formData.isSudaneseMode) return 'bg-gradient-to-r from-cyan-700 to-cyan-500 hover:from-cyan-600 hover:to-cyan-400 text-white shadow-cyan-900/50';
    return 'bg-gradient-to-r from-brand-700 to-brand-500 hover:from-brand-600 hover:to-brand-400 text-white shadow-brand-900/50';
  };

  return (
    <div className="input-panel-container bg-[#1f2937] rounded-2xl p-6 shadow-2xl border border-gray-700 h-full flex flex-col">
      <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-3 border-b border-gray-700 pb-4">
        <span className="bg-brand-500 text-brand-950 w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-lg font-bold">1</span>
        إدخال البيانات
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6 flex-grow">
        
        {/* Client Name & Service */}
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-1.5">اسم العميل</label>
            <input
              type="text"
              name="clientName"
              required
              value={formData.clientName}
              onChange={handleChange}
              className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition placeholder-gray-600"
              placeholder="مثال: K.Travel"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-1.5">نوع الخدمة / المنتج</label>
            <input
              type="text"
              name="serviceType"
              required
              value={formData.serviceType}
              onChange={handleChange}
              className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition placeholder-gray-600"
              placeholder="مثال: شركة سياحة دينية"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Duration - Now Text Input */}
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-1.5">مدة الفيديو</label>
            <input
              type="text"
              name="duration"
              required
              value={formData.duration}
              onChange={handleChange}
              className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition placeholder-gray-600"
              placeholder="مثال: 60 ثانية"
            />
          </div>

          {/* Tone */}
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-1.5">نبرة السكريبت</label>
            <div className="relative">
              <select
                name="tone"
                value={formData.tone}
                onChange={handleChange}
                className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 outline-none appearance-none cursor-pointer"
              >
                {Object.values(ToneType).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
               <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center px-3 text-gray-400">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>
        </div>

        {/* Scene Settings Section */}
        <div className="bg-gray-800/50 p-5 rounded-xl border border-gray-600 space-y-5 relative overflow-hidden">
          <h3 className="text-brand-400 font-bold text-sm mb-2 border-b border-gray-700 pb-2 flex justify-between items-center">
             <span>🎬 إعدادات المشهد والهوية</span>
             <div className="flex gap-2">
                {formData.isSaudiMode && <span className="bg-emerald-900/50 text-emerald-400 text-[10px] px-2 py-1 rounded border border-emerald-500/30 animate-pulse">السعودية</span>}
                {formData.isSaidiMode && <span className="bg-orange-900/50 text-orange-400 text-[10px] px-2 py-1 rounded border border-orange-500/30 animate-pulse">الصعيد</span>}
                {formData.isSudaneseMode && <span className="bg-cyan-900/50 text-cyan-400 text-[10px] px-2 py-1 rounded border border-cyan-500/30 animate-pulse">السودان</span>}
             </div>
          </h3>

          {/* Identity Toggles Grid - Now 3 Columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
             {/* Saudi Mode Toggle */}
            <label className={`flex flex-col items-center justify-center gap-2 cursor-pointer p-2 rounded-lg border transition-all ${formData.isSaudiMode ? 'bg-emerald-900/20 border-emerald-500/50' : 'bg-gray-900 border-gray-700 hover:border-gray-500'}`}>
              <div className="relative">
                <input 
                  type="checkbox" 
                  name="isSaudiMode"
                  checked={formData.isSaudiMode}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
              </div>
              <span className={`text-xs font-bold text-center ${formData.isSaudiMode ? 'text-emerald-400' : 'text-gray-300'}`}>
                🇸🇦 الوضع السعودي
              </span>
            </label>

            {/* Saidi Mode Toggle */}
            <label className={`flex flex-col items-center justify-center gap-2 cursor-pointer p-2 rounded-lg border transition-all ${formData.isSaidiMode ? 'bg-orange-900/20 border-orange-500/50' : 'bg-gray-900 border-gray-700 hover:border-gray-500'}`}>
               <div className="relative">
                <input 
                  type="checkbox" 
                  name="isSaidiMode"
                  checked={formData.isSaidiMode}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-600"></div>
              </div>
              <span className={`text-xs font-bold text-center ${formData.isSaidiMode ? 'text-orange-400' : 'text-gray-300'}`}>
                👳🏽‍♂️ الوضع الصعيدي
              </span>
            </label>

             {/* Sudanese Mode Toggle */}
             <label className={`flex flex-col items-center justify-center gap-2 cursor-pointer p-2 rounded-lg border transition-all ${formData.isSudaneseMode ? 'bg-cyan-900/20 border-cyan-500/50' : 'bg-gray-900 border-gray-700 hover:border-gray-500'}`}>
               <div className="relative">
                <input 
                  type="checkbox" 
                  name="isSudaneseMode"
                  checked={formData.isSudaneseMode}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-600"></div>
              </div>
              <span className={`text-xs font-bold text-center ${formData.isSudaneseMode ? 'text-cyan-400' : 'text-gray-300'}`}>
                🇸🇩 الوضع السوداني
              </span>
            </label>
          </div>
          
          {/* Character Strategy */}
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-1.5">استراتيجية الشخصيات</label>
            <div className="relative">
              <select
                name="characterStrategy"
                value={formData.characterStrategy}
                onChange={handleChange}
                className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-brand-500 outline-none"
              >
                {Object.values(CharacterStrategy).map((strat) => (
                  <option key={strat} value={strat}>{strat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Clothing Strategy - Binary Choice */}
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2">ستايل ملابس السيدات</label>
            <div className="flex bg-gray-900 rounded-lg p-1 border border-gray-600">
              <button
                type="button"
                onClick={() => handleClothingChange(ClothingStrategy.MODEST)}
                className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${
                  formData.clothingStrategy === ClothingStrategy.MODEST
                    ? 'bg-brand-600 text-white shadow'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                {formData.isSaudiMode ? '🧕 عبايات محتشمة' : 
                 formData.isSaidiMode ? '🧕 عبايات صعيدي' : 
                 formData.isSudaneseMode ? '🧕 التوب السوداني' :
                 '🧕 ملابس محتشمة'}
              </button>
              <button
                type="button"
                onClick={() => handleClothingChange(ClothingStrategy.MODERN)}
                className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${
                  formData.clothingStrategy === ClothingStrategy.MODERN
                    ? 'bg-brand-600 text-white shadow'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                {formData.isSaudiMode ? '🕶️ عبايات ملونة' : 
                 formData.isSaidiMode ? '🕶️ عبايات مودرن' : 
                 formData.isSudaneseMode ? '🕶️ عبايات كاجوال' :
                 '🕶️ ملابس عصرية'}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-3 border-t border-gray-700/50 mt-2">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input 
                  type="checkbox" 
                  name="connectedScenes"
                  checked={formData.connectedScenes}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-500"></div>
              </div>
              <span className="text-sm font-medium text-gray-300 group-hover:text-white transition">ترابط المشاهد (قصة متصلة)</span>
            </label>

             <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input 
                  type="checkbox" 
                  name="hasVoiceOver"
                  checked={formData.hasVoiceOver}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-500"></div>
              </div>
              <span className="text-sm font-medium text-gray-300 group-hover:text-white transition">إضافة تعليق صوتي (Voice Over)</span>
            </label>
          </div>
        </div>

        {/* Multimodal Input Section */}
        <div className="bg-gray-800/50 p-5 rounded-xl border border-gray-600 space-y-4">
          <h3 className="text-brand-400 font-bold text-sm mb-2">🎙️ تعليمات صوتية و 📸 صور</h3>
          
          {/* Audio Input */}
          <div className="flex flex-col gap-2">
            {!formData.audioBlob ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition ${
                    isRecording 
                      ? 'bg-red-600 text-white animate-pulse shadow-red-900/50 shadow-lg' 
                      : 'bg-gray-900 text-gray-300 hover:bg-gray-700 border border-gray-700'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <span className="w-2 h-2 bg-white rounded-full"></span>
                      إيقاف ({formatTime(recordingTime)})
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                      </svg>
                      تسجيل
                    </>
                  )}
                </button>
                <button
                   type="button"
                   onClick={() => document.getElementById('audio-upload')?.click()}
                   className="flex-1 bg-gray-900 text-gray-300 hover:bg-gray-700 border border-gray-700 py-3 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition"
                >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                   رفع ملف
                </button>
                <input 
                  type="file" 
                  id="audio-upload" 
                  accept="audio/*" 
                  className="hidden" 
                  onChange={handleAudioFileUpload}
                />
              </div>
            ) : (
              <div className="flex items-center justify-between bg-brand-900/20 border border-brand-500/30 p-3 rounded-lg">
                <div className="flex items-center gap-2 text-brand-400 text-sm font-bold">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0117 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
                  </svg>
                  <span>تم حفظ الصوت</span>
                </div>
                <button type="button" onClick={handleDeleteAudio} className="text-red-400 hover:text-red-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* Images Input */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-gray-900 text-gray-300 hover:bg-gray-700 border border-gray-700 py-3 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition border-dashed border-2"
              >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                 اختيار صور
              </button>
              <input 
                type="file" 
                multiple 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
            </div>
            
            {/* Image Preview */}
            {(formData.imageFiles && formData.imageFiles.length > 0) && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.imageFiles.map((file, index) => (
                  <div key={index} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-600 group">
                    <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
                    <button 
                      type="button" 
                      onClick={() => removeImage(index)}
                      className="absolute inset-0 bg-black/60 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Original Brief */}
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1.5">النص الأصلي من العميل (Brief)</label>
          <textarea
            name="originalBrief"
            rows={4}
            value={formData.originalBrief}
            onChange={handleChange}
            className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition placeholder-gray-600 resize-none"
            placeholder="انسخ الكلام اللي العميل بعته هنا..."
          ></textarea>
        </div>

         {/* Extra Info */}
         <div>
          <label className="block text-xs font-bold text-gray-400 mb-1.5">معلومات إضافية (اختياري)</label>
          <input
            type="text"
            name="extraInfo"
            value={formData.extraInfo}
            onChange={handleChange}
            className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition placeholder-gray-600"
            placeholder="أي ملاحظات خاصة..."
          />
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-4 rounded-xl font-black text-lg shadow-xl transform transition-all duration-200 ${getSubmitButtonClass()} hover:scale-[1.02] active:scale-[0.98]`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                جاري التحليل والكتابة...
              </span>
            ) : (
              `Generate Script by Eslam Eldeep ${formData.isSaudiMode ? '🇸🇦' : formData.isSaidiMode ? '👳🏽‍♂️' : formData.isSudaneseMode ? '🇸🇩' : '🚀'}`
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InputPanel;
