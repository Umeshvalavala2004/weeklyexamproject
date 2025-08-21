
import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import LoginForm from '../components/LoginForm';
import { useNavigate } from 'react-router-dom';
import { db } from '@/lib/firebase';
import { useExam } from '@/contexts/ExamContext';

const Index = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { setExamConfig } = useExam();

  useEffect(() => {
    // Sync active exam into context when app loads
    const unsub = db.collection('exams').doc('active').onSnapshot((docSnap: any) => {
      const data = docSnap?.data?.();
      if (data?.title && Array.isArray(data.questionSets)) {
        setExamConfig({
          title: data.title,
          instructions: data.instructions || '',
          duration: data.duration || 0,
          questionSets: data.questionSets,
          updatedAt: data.updatedAt || new Date().toISOString()
        });
      }
    });
    return () => { try { unsub && unsub(); } catch {} };
  }, [setExamConfig]);

  useEffect(() => {
    if (currentUser?.role === 'trainer') {
      navigate('/trainer', { replace: true });
    } else if (currentUser?.role === 'intern') {
      navigate('/intern', { replace: true });
    }
  }, [currentUser, navigate]);

  if (!currentUser) {
    return <LoginForm />;
  }

  return <LoginForm />;
};

export default Index;
