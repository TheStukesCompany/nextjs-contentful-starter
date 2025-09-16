'use client';

import React, { useState } from 'react';

export default function TranslatePage() {
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState('es'); // Default to Spanish
  const [message, setMessage] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleLanguageChange = (event) => {
    setLanguage(event.target.value);
  };

  const handleDownload = () => {
    if (!subtitle || !file) return;

    const blob = new Blob([subtitle], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const fileName = file.name.replace(/\.[^/.]+$/, "");
    a.download = `${fileName}_${language}.srt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setSubtitle('');
    setIsLoading(true);

    if (!file) {
      setMessage('Please select a file to upload.');
      setIsLoading(false);
      return;
    }

    const formData = new FormData();
    formData.append('video-file', file);
    formData.append('language', language);

    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Translation successful!');
        setSubtitle(data.subtitle);
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (error) {
      setMessage('An error occurred while uploading the file.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-4">Movie Translator</h1>
      <p className="text-lg mb-8">
        Upload a movie file and select a language to translate the subtitles.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="video-file" className="block text-sm font-medium text-gray-700">
            Video File
          </label>
          <input
            id="video-file"
            name="video-file"
            type="file"
            onChange={handleFileChange}
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
          />
        </div>
        <div>
          <label htmlFor="language" className="block text-sm font-medium text-gray-700">
            Target Language
          </label>
          <select
            id="language"
            name="language"
            value={language}
            onChange={handleLanguageChange}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="ja">Japanese</option>
            <option value="zh-CN">Chinese</option>
          </select>
        </div>
        <div>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {isLoading ? 'Translating...' : 'Translate'}
          </button>
        </div>
      </form>
      {message && <p className="mt-4">{message}</p>}
      {subtitle && (
        <div className="mt-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Translated Subtitles:</h2>
            <button
              onClick={handleDownload}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Download .srt
            </button>
          </div>
          <pre className="bg-gray-100 p-4 rounded-md overflow-auto max-h-96">{subtitle}</pre>
        </div>
      )}
    </div>
  );
}
