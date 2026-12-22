import { useState, useEffect } from 'react';
import { MessageSquare, MailPlus, Briefcase, Settings } from 'lucide-react';
import type { FounderSettings, LeadNote, NexusTask } from './data/nexusKnowledge';
import { NexusStore, type ChatMessage } from './lib/nexusStore';
import { askNexusCopilot } from './lib/nexusAI';
import { NexusCopilotChat } from './components/nexus/NexusCopilotChat';
import { NexusComposerView } from './components/nexus/NexusComposerView';
import { NexusStatusView } from './components/nexus/NexusStatusView';
import { NexusSettingsView } from './components/nexus/NexusSettingsView';

type TabKey = 'copilot' | 'composer' | 'status' | 'settings';

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('copilot');
  const [messages, setMessages] = useState<ChatMessage[]>(() => NexusStore.getChat());
  const [settings, setSettings] = useState<FounderSettings>(() => NexusStore.getSettings());
  const [tasks, setTasks] = useState<NexusTask[]>(() => NexusStore.getTasks());
  const [leads, setLeads] = useState<LeadNote[]>(() => NexusStore.getLeads());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    NexusStore.saveChat(messages);
  }, [messages]);

  const handleSend = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setActiveTab('copilot');
    setIsLoading(true);

    try {
      const reply = await askNexusCopilot({
        history: messages,
        userMessage: text,
        settings,
        tasks,
        leads,
      });
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: reply,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (confirm('هل تريد مسح سجل المحادثة وبدء محادثة جديدة؟')) {
      setMessages(NexusStore.clearChat());
    }
  };

  const handleSaveSettings = (next: FounderSettings) => {
    setSettings(next);
    NexusStore.saveSettings(next);
  };

  const handleChangeTasks = (next: NexusTask[]) => {
    setTasks(next);
    NexusStore.saveTasks(next);
  };

  const handleChangeLeads = (next: LeadNote[]) => {
    setLeads(next);
    NexusStore.saveLeads(next);
  };

  const handleDataRestored = () => {
    setMessages(NexusStore.getChat());
    setSettings(NexusStore.getSettings());
    setTasks(NexusStore.getTasks());
    setLeads(NexusStore.getLeads());
  };

  const tabs: Array<{ key: TabKey; label: string; icon: typeof MessageSquare }> = [
    { key: 'copilot', label: 'المساعد', icon: MessageSquare },
    { key: 'composer', label: 'الكتابة', icon: MailPlus },
    { key: 'status', label: 'المشروع', icon: Briefcase },
    { key: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="h-screen max-h-screen w-screen overflow-hidden bg-[#06090f] text-white flex justify-center">
      <div className="w-full max-w-3xl h-full flex flex-col bg-[#080c14] lg:border-x lg:border-white/[0.06] overflow-hidden">
        {/* Active Screen */}
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col">
          {activeTab === 'copilot' && (
            <NexusCopilotChat
              messages={messages}
              isLoading={isLoading}
              onSend={handleSend}
              onClear={handleClearChat}
            />
          )}

          {activeTab === 'composer' && (
            <NexusComposerView
              settings={settings}
              tasks={tasks}
              leads={leads}
              onSendToChat={(prompt) => handleSend(prompt)}
            />
          )}

          {activeTab === 'status' && (
            <NexusStatusView
              settings={settings}
              tasks={tasks}
              leads={leads}
              onChangeTasks={handleChangeTasks}
              onChangeLeads={handleChangeLeads}
            />
          )}

          {activeTab === 'settings' && (
            <NexusSettingsView
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onDataRestored={handleDataRestored}
            />
          )}
        </main>

        {/* Clean 4-Tab Bottom Navigation */}
        <nav className="flex-shrink-0 grid grid-cols-4 border-t border-white/[0.08] bg-[#0b0f17] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors ${
                  isActive
                    ? 'text-emerald-400 bg-emerald-500/10'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-bold leading-none">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default App;
