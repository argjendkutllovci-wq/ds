import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Image as ImageIcon, Send, Upload, Loader2, Sparkles, X, Gamepad2 } from 'lucide-react';
import { generateOrEditImage } from './services/geminiService';

export default function App() {
  const [prompt, setPrompt] = useState('A student in a classroom playing CS2 on a laptop, cinematic lighting, realistic style');
  const [image, setImage] = useState<string | null>(null);
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBaseImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await generateOrEditImage(
        prompt,
        baseImage || undefined,
        baseImage ? baseImage.split(';')[0].split(':')[1] : undefined
      );

      if (result) {
        setImage(result);
      } else {
        setError("Failed to generate image. Please try a different prompt.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during generation.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-4xl mb-12 flex flex-col items-center text-center">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-4"
        >
          <div className="bg-zinc-100 p-2 rounded-lg">
            <Gamepad2 className="w-8 h-8 text-zinc-950" />
          </div>
          <h1 className="text-4xl md:text-6xl font-display uppercase tracking-tighter text-zinc-100">
            Classroom <span className="text-zinc-500">CS2</span>
          </h1>
        </motion.div>
        <p className="text-zinc-400 font-mono text-sm uppercase tracking-widest">
          Powered by Gemini 2.5 Flash Image
        </p>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Controls Section */}
        <section className="space-y-6">
          <div className="bg-zinc-900 brutal-border p-6 brutal-shadow">
            <h2 className="font-display text-xl uppercase mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5" /> Create or Edit
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-zinc-500 mb-2">
                  Prompt
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe what you want to see..."
                  className="w-full bg-zinc-950 brutal-border p-4 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-100 min-h-[120px] resize-none"
                />
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 brutal-border py-3 font-mono text-sm uppercase transition-all"
                  >
                    <Upload className="w-4 h-4" />
                    {baseImage ? 'Change Image' : 'Upload Base Image'}
                  </button>
                  {baseImage && (
                    <button
                      type="button"
                      onClick={() => setBaseImage(null)}
                      className="bg-red-900/20 text-red-500 brutal-border border-red-900/50 p-3 hover:bg-red-900/40 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />

                {baseImage && (
                  <div className="relative aspect-video w-full brutal-border overflow-hidden bg-zinc-950">
                    <img 
                      src={baseImage} 
                      alt="Base" 
                      className="w-full h-full object-cover opacity-50" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-mono uppercase bg-zinc-900 px-2 py-1">Base Image Loaded</span>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-zinc-100 text-zinc-950 py-4 font-display text-2xl uppercase tracking-tight flex items-center justify-center gap-3 brutal-shadow-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Send className="w-6 h-6" />
                      Generate
                    </>
                  )}
                </button>
              </div>
            </form>

            {error && (
              <div className="mt-4 p-3 bg-red-900/20 border border-red-900/50 text-red-500 text-sm font-mono">
                {error}
              </div>
            )}
          </div>

          <div className="bg-zinc-900/50 p-4 border border-zinc-800 rounded-lg">
            <h3 className="text-xs font-mono uppercase text-zinc-500 mb-2">Pro Tips</h3>
            <ul className="text-xs text-zinc-400 space-y-1 list-disc pl-4">
              <li>Be specific about the lighting and environment.</li>
              <li>Mention "CS2" or "Counter-Strike 2" for better results.</li>
              <li>Upload a photo of your classroom to edit it!</li>
            </ul>
          </div>
        </section>

        {/* Result Section */}
        <section className="lg:sticky lg:top-8">
          <div className="bg-zinc-900 brutal-border p-2 brutal-shadow min-h-[400px] flex flex-col">
            <div className="flex items-center justify-between p-2 border-b border-zinc-800 mb-2">
              <span className="text-xs font-mono uppercase text-zinc-500">Output</span>
              {image && (
                <a 
                  href={image} 
                  download="generated-cs2.png"
                  className="text-[10px] font-mono uppercase text-zinc-400 hover:text-zinc-100 underline"
                >
                  Download
                </a>
              )}
            </div>
            
            <div className="flex-1 relative bg-zinc-950 flex items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait">
                {image ? (
                  <motion.img
                    key={image}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    src={image}
                    alt="Generated output"
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex flex-col items-center text-zinc-700 gap-4">
                    <ImageIcon className="w-16 h-16 opacity-20" />
                    <p className="text-sm font-mono uppercase tracking-tighter opacity-40">No image generated yet</p>
                  </div>
                )}
              </AnimatePresence>

              {isLoading && (
                <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-12 h-12 text-zinc-100 animate-spin" />
                  <p className="font-mono text-xs uppercase animate-pulse">Processing pixels...</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-20 py-8 border-t border-zinc-900 w-full max-w-4xl text-center">
        <p className="text-zinc-600 text-[10px] font-mono uppercase tracking-[0.2em]">
          Classroom CS2 Generator &copy; 2024
        </p>
      </footer>
    </div>
  );
}
