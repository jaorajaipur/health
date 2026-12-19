import { AppShell } from './components/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { DiagnosticBookingPage } from './pages/DiagnosticBookingPage';
import { HealthInsurancePage } from './pages/HealthInsurancePage';
import { HealthRecordsPage } from './pages/HealthRecordsPage';
import { HomeHubPage } from './pages/HomeHubPage';
import { HomeNursingPage } from './pages/HomeNursingPage';
import { MedicalEquipmentPage } from './pages/MedicalEquipmentPage';
import { PharmacyCartPage } from './pages/PharmacyCartPage';
import { ProfilePage } from './pages/ProfilePage';
import { SymptomCheckerPage } from './pages/SymptomCheckerPage';

function ActiveScreen() {
  const { route } = useApp();

  switch (route) {
    case 'pharmacy':
      return <PharmacyCartPage />;
    case 'diagnostics':
      return <DiagnosticBookingPage />;
    case 'symptom-checker':
      return <SymptomCheckerPage />;
    case 'nursing':
      return <HomeNursingPage />;
    case 'equipment':
      return <MedicalEquipmentPage />;
    case 'insurance':
      return <HealthInsurancePage />;
    case 'records':
      return <HealthRecordsPage />;
    case 'profile':
      return <ProfilePage />;
    case 'home':
    default:
      return <HomeHubPage />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <AppShell>
        <ActiveScreen />
      </AppShell>
    </AppProvider>
  );
}
