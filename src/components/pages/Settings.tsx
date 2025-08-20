import React from 'react';
import styled from 'styled-components';
import { Settings as SettingsIcon, User, Bell, Shield, Palette } from 'lucide-react';
import { usePredictiveLoading } from '../../hooks/usePredictiveLoading';

const PageContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

const PageHeader = styled.div`
  margin-bottom: 2rem;
  
  h1 {
    font-size: 2rem;
    font-weight: 800;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
`;

const SettingsSection = styled.div`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 1rem;
  padding: 2rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  
  .icon {
    width: 24px;
    height: 24px;
    color: #667eea;
  }
  
  h2 {
    font-size: 1.25rem;
    font-weight: 700;
    color: #1e293b;
  }
`;

const SettingRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid rgba(226, 232, 240, 0.5);
  
  &:last-child {
    border-bottom: none;
  }
`;

const SettingInfo = styled.div`
  h3 {
    font-size: 1rem;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 0.25rem;
  }
  
  p {
    font-size: 0.875rem;
    color: #64748b;
  }
`;

const ToggleSwitch = styled.button<{ active: boolean }>`
  width: 48px;
  height: 24px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  position: relative;
  transition: all 0.2s ease;
  background: ${props => props.active 
    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
    : '#e2e8f0'
  };
  
  &:after {
    content: '';
    position: absolute;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: white;
    top: 2px;
    left: ${props => props.active ? '26px' : '2px'};
    transition: all 0.2s ease;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 0;
  
  .avatar {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 600;
    font-size: 1.25rem;
  }
  
  .info {
    h3 {
      font-size: 1.1rem;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 0.25rem;
    }
    
    p {
      font-size: 0.875rem;
      color: #64748b;
    }
  }
`;

const Settings: React.FC = () => {
  const { getCachedPageData } = usePredictiveLoading();
  
  const settingsData = getCachedPageData('settings') || {
    user: {
      name: 'Demo User',
      email: 'demo@example.com',
      role: 'Administrator'
    },
    preferences: {
      theme: 'light',
      notifications: true,
      autoSave: true
    }
  };

  return (
    <PageContainer>
      <PageHeader>
        <h1>Settings</h1>
      </PageHeader>
      
      <SettingsSection>
        <SectionHeader>
          <User className="icon" />
          <h2>Account</h2>
        </SectionHeader>
        
        <UserInfo>
          <div className="avatar">
            {settingsData.user.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="info">
            <h3>{settingsData.user.name}</h3>
            <p>{settingsData.user.email}</p>
            <p>Role: {settingsData.user.role}</p>
          </div>
        </UserInfo>
      </SettingsSection>

      <SettingsSection>
        <SectionHeader>
          <Bell className="icon" />
          <h2>Notifications</h2>
        </SectionHeader>
        
        <SettingRow>
          <SettingInfo>
            <h3>Push Notifications</h3>
            <p>Receive notifications about important updates</p>
          </SettingInfo>
          <ToggleSwitch active={settingsData.preferences.notifications} />
        </SettingRow>
        
        <SettingRow>
          <SettingInfo>
            <h3>Email Notifications</h3>
            <p>Get email updates for order changes</p>
          </SettingInfo>
          <ToggleSwitch active={true} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection>
        <SectionHeader>
          <Palette className="icon" />
          <h2>Preferences</h2>
        </SectionHeader>
        
        <SettingRow>
          <SettingInfo>
            <h3>Auto Save</h3>
            <p>Automatically save changes as you work</p>
          </SettingInfo>
          <ToggleSwitch active={settingsData.preferences.autoSave} />
        </SettingRow>
        
        <SettingRow>
          <SettingInfo>
            <h3>Dark Mode</h3>
            <p>Use dark theme for better nighttime viewing</p>
          </SettingInfo>
          <ToggleSwitch active={settingsData.preferences.theme === 'dark'} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection>
        <SectionHeader>
          <Shield className="icon" />
          <h2>Security</h2>
        </SectionHeader>
        
        <SettingRow>
          <SettingInfo>
            <h3>Two-Factor Authentication</h3>
            <p>Add an extra layer of security to your account</p>
          </SettingInfo>
          <ToggleSwitch active={false} />
        </SettingRow>
        
        <SettingRow>
          <SettingInfo>
            <h3>Session Timeout</h3>
            <p>Automatically log out after inactivity</p>
          </SettingInfo>
          <ToggleSwitch active={true} />
        </SettingRow>
      </SettingsSection>
    </PageContainer>
  );
};

export default Settings;
