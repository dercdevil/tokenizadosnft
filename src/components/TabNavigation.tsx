// components/TabNavigation.tsx
"use client";

interface Tab {
  id: string;
  label: string;
  icon: string;
}

interface TabNavigationProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

const tabs: Tab[] = [
  { id: "mint", label: "Mintear NFT", icon: "✨" },
  { id: "gallery", label: "Mis NFTs", icon: "🖼️" },
  { id: "contract", label: "Contrato", icon: "⚙️" },
];

export default function TabNavigation({
  activeTab,
  onTabChange,
}: TabNavigationProps) {
  return (
    <div className="flex justify-center mb-8">
      <div className="bg-white/20 backdrop-blur-sm rounded-lg p-1 shadow-lg">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`px-6 py-3 rounded-md font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? "bg-white text-purple-600 shadow-md"
                : "text-white hover:bg-white/10"
            }`}
          >
            <span className="mr-2">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
