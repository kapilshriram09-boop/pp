import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Case } from '../types';

interface CaseContextType {
  cases: Case[];
  addCase: (newCase: Omit<Case, 'id'>) => void;
  updateCase: (id: string, updates: Partial<Omit<Case, 'id'>>) => void;
}

const CaseContext = createContext<CaseContextType | undefined>(undefined);

export const useCases = () => {
  const context = useContext(CaseContext);
  if (!context) {
    throw new Error('useCases must be used within a CaseProvider');
  }
  return context;
};

interface CaseProviderProps {
  children: ReactNode;
}

export const CaseProvider: React.FC<CaseProviderProps> = ({ children }) => {
  const [cases, setCases] = useState<Case[]>(() => {
    try {
      const savedCases = localStorage.getItem('cases');
      return savedCases ? JSON.parse(savedCases) : [];
    } catch (error) {
      console.error('Error reading cases from localStorage', error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('cases', JSON.stringify(cases));
    } catch (error) {
      console.error('Error saving cases to localStorage', error);
    }
  }, [cases]);

  const addCase = (newCase: Omit<Case, 'id'>) => {
    const caseWithId: Case = { ...newCase, id: new Date().toISOString() };
    setCases(prevCases => [...prevCases, caseWithId]);
  };

  const updateCase = (id: string, updates: Partial<Omit<Case, 'id'>>) => {
    setCases(prevCases =>
      prevCases.map(c => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  const value = { cases, addCase, updateCase };

  return (
    <CaseContext.Provider value={value}>
      {children}
    </CaseContext.Provider>
  );
};
