import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import AiAssistant from '@/components/ai/AiAssistant';
import AiFeaturePanels from '@/components/ai/AiFeaturePanels';

export default function AiPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-sky-50">
      <Header />
      <Sidebar />

      <main className="ml-[377px] mt-[113px] p-8">
        <div className="max-w-5xl mx-auto">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <span className="text-4xl">🤖</span>
              <h1 className="text-3xl font-bold text-gray-800">AI</h1>
            </div>
          </div>

          {/* Advanced feature panels */}
          <AiFeaturePanels />

          {/* Chat Interface */}
          <AiAssistant />
        </div>
      </main>
    </div>
  );
}
