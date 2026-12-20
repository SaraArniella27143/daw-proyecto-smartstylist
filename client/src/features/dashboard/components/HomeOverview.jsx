import TodayLookPanel from './TodayLookPanel';
import WelcomeSection from './WelcomeSection';
import './HomeOverview.css';

export default function HomeOverview({ firstName, onNavigate }) {
  return (
    <div className="dashboard-content">
      <WelcomeSection firstName={firstName} />
      <TodayLookPanel onNavigate={onNavigate} />
      <footer className="dashboard-footer"><span>SMARTSTYLIST</span><span>VÍSTETE DE TI, TODOS LOS DÍAS.</span></footer>
    </div>
  );
}
