import FeaturedLook from './FeaturedLook';
import WelcomeSection from './WelcomeSection';
import './HomeOverview.css';

export default function HomeOverview({ firstName, onNavigate }) {
  return (
    <div className="dashboard-content">
      <WelcomeSection firstName={firstName} />
      <FeaturedLook onDiscover={() => onNavigate('Mis looks')} />
      <footer className="dashboard-footer"><span>SMARTSTYLIST</span><span>VÍSTETE DE TI, TODOS LOS DÍAS.</span></footer>
    </div>
  );
}
