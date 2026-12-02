import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AboutPageHeader from "../../components/AboutPageHeader";
import {
  TeamGrid,
  TeamMemberBioModal,
  TeamSectionHeader,
} from "../../components/team";
import { teamData } from "../../data/teamData";

const ALL_TAB = "All";

export default function Teams() {
  const navigate = useNavigate();
  const [activeDepartment, setActiveDepartment] = useState(ALL_TAB);
  const [selectedMemberId, setSelectedMemberId] = useState(null);

  const departmentTabs = useMemo(() => {
    const counts = new Map();
    teamData.forEach((member) => {
      if (member.department) {
        counts.set(member.department, (counts.get(member.department) || 0) + 1);
      }
    });

    return [
      { value: ALL_TAB, label: "All Team", count: teamData.length },
      ...Array.from(counts.entries()).map(([dept, count]) => ({
        value: dept,
        label: dept,
        count,
      })),
    ];
  }, []);

  const visibleMembers = useMemo(() => {
    if (activeDepartment === ALL_TAB) return teamData;
    return teamData.filter((member) => member.department === activeDepartment);
  }, [activeDepartment]);

  const selectedIndex = useMemo(
    () => visibleMembers.findIndex((member) => member.id === selectedMemberId),
    [visibleMembers, selectedMemberId]
  );

  const selectedMember =
    selectedIndex >= 0 ? visibleMembers[selectedIndex] : null;

  const handleTabChange = (nextTab) => {
    setActiveDepartment(nextTab);
    setSelectedMemberId(null);
  };

  const handlePrevMember = () => {
    if (selectedIndex > 0) {
      setSelectedMemberId(visibleMembers[selectedIndex - 1].id);
    }
  };

  const handleNextMember = () => {
    if (selectedIndex >= 0 && selectedIndex < visibleMembers.length - 1) {
      setSelectedMemberId(visibleMembers[selectedIndex + 1].id);
    }
  };

  const handleConnect = (member) => {
    setSelectedMemberId(null);
    if (member?.connectUrl) {
      window.open(member.connectUrl, "_blank", "noopener,noreferrer");
      return;
    }
    navigate("/contact");
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <AboutPageHeader headerText="TEAMS" />

      <main className="flex-1 bg-white">
        <TeamSectionHeader
          eyebrow="BEJITE LEADERSHIP & TEAM"
          titlePrefix="Team"
          titleHighlight="Members"
          subtitle="Behind Bejite is a passionate team of innovators, designers, and problem-solvers committed to reshaping the future of recruitment. We combine industry expertise with creativity and technology to make hiring and job seeking easier, faster, and more rewarding."
          tabs={departmentTabs}
          activeTab={activeDepartment}
          onTabChange={handleTabChange}
        />

        <TeamGrid
          members={visibleMembers}
          onSelectMember={(member) => setSelectedMemberId(member.id)}
        />
      </main>

      <TeamMemberBioModal
        member={selectedMember}
        onClose={() => setSelectedMemberId(null)}
        onPrev={handlePrevMember}
        onNext={handleNextMember}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < visibleMembers.length - 1}
        onConnect={handleConnect}
      />
    </div>
  );
}
