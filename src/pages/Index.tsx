
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import LoginForm from '../components/LoginForm';
import TrainerDashboard from '../components/TrainerDashboard';
import InternDashboard from '../components/InternDashboard';

const Index = () => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <LoginForm />;
  }

  if (currentUser.role === 'trainer') {
    return <TrainerDashboard />;
  }

  return <InternDashboard />;
};

export default Index;
