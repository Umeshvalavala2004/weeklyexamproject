import React, { createContext, useContext, useEffect, useState } from 'react';
export interface ExamConfig {
  title: string;
  instructions: string;
  duration: number; // minutes
  questionSets: {
    id: string;
    name: string;
    fileUrl: string;
    fileName: string;
    uploadedAt: string | Date;
  }[]; // up to 4
  updatedAt: string;
}

interface ExamContextType {
  examConfig: ExamConfig | null;
  setExamConfig: (config: ExamConfig | null) => void;
}

const ExamContext = createContext<ExamContextType | undefined>(undefined);

export const useExam = () => {
  const ctx = useContext(ExamContext);
  if (!ctx) throw new Error('useExam must be used within ExamProvider');
  return ctx;
};

const STORAGE_KEY = 'examConfig';

export const ExamProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [examConfig, setExamConfigState] = useState<ExamConfig | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setExamConfigState(JSON.parse(raw));
    } catch {}
  }, []);

  const setExamConfig = (config: ExamConfig | null) => {
    setExamConfigState(config);
    try {
      if (config) localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {}
  };

  return (
    <ExamContext.Provider value={{ examConfig, setExamConfig }}>
      {children}
    </ExamContext.Provider>
  );
};


