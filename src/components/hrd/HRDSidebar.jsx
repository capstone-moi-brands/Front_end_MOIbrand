import { getGlassCapsuleStyle, getGlassTooltipStyle } from './hrdTheme';
import { useTheme } from '../../context/ThemeContext';
import HRDDesktopSidebar from './sidebar/HRDDesktopSidebar';
import HRDMobileNav from './sidebar/HRDMobileNav';

function HRDSidebar({
  user,
  activeTab,
  onSelectTab,
  expanded,
  onToggleExpand,
  openCount,
  applicantCount,
  newApplicantCount,
  onBackHome,
  onOpenApplicantPortal,
  onSignOut,
}) {
  const { isLight, toggleTheme } = useTheme();
  const capsuleStyle = getGlassCapsuleStyle(isLight);
  const tooltipStyle = getGlassTooltipStyle(isLight);
  const userLabel = user?.email || 'hrd@hrdmoi.com';

  const getBadge = (id) => {
    if (id === 'vacancies') return openCount;
    if (id === 'applicants') return newApplicantCount > 0 ? newApplicantCount : applicantCount;
    return null;
  };

  return (
    <>
      <HRDDesktopSidebar
        activeTab={activeTab}
        expanded={expanded}
        isLight={isLight}
        userLabel={userLabel}
        newApplicantCount={newApplicantCount}
        capsuleStyle={capsuleStyle}
        tooltipStyle={tooltipStyle}
        getBadge={getBadge}
        onToggleExpand={onToggleExpand}
        onSelectTab={onSelectTab}
        onOpenApplicantPortal={onOpenApplicantPortal}
        onToggleTheme={toggleTheme}
        onSignOut={onSignOut}
      />
      <HRDMobileNav
        activeTab={activeTab}
        userLabel={userLabel}
        newApplicantCount={newApplicantCount}
        capsuleStyle={capsuleStyle}
        onSelectTab={onSelectTab}
        onBackHome={onBackHome}
        onOpenApplicantPortal={onOpenApplicantPortal}
        onSignOut={onSignOut}
      />
    </>
  );
}

export default HRDSidebar;
