import { AgentHQScene } from './components/scene/AgentHQScene';
import { AgentChatPanel } from './components/ui/AgentChatPanel';
import { CommandPalette } from './components/ui/CommandPalette';
import { MinimapControls } from './components/ui/MinimapControls';
import { ModelTags } from './components/ui/ModelTags';
import { RoomPanel } from './components/ui/RoomPanel';
import { SecondaryTabOverlays } from './components/ui/SecondaryTabOverlays';
import { TaskBoardPanel } from './components/ui/TaskBoardPanel';
import { ToastContainer } from './components/ui/ToastContainer';
import { TopBar } from './components/ui/TopBar';

function App() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050a18]">
      <AgentHQScene />

      <TopBar />
      <RoomPanel />
      <AgentChatPanel />
      <TaskBoardPanel />
      <SecondaryTabOverlays />
      <ToastContainer />
      <ModelTags />
      <MinimapControls />
      <CommandPalette />
    </div>
  );
}

export default App;
