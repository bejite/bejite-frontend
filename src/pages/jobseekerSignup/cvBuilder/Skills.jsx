import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useOutletContext, useNavigate, useLocation } from "react-router-dom";
import NavigationButtons from "../../../components/NavigationButtons";
import {
  FaPlus,
  FaTrash,
  FaCheck,
  FaRocket,
  FaGraduationCap,
  FaUserTie,
  FaStar,
  FaBriefcase,
  FaCrown,
  FaSeedling,
} from "react-icons/fa";
import useAuth from "../../../hooks/useAuth";
import Loader from "../../../components/ui/Loader";
import { toast } from "react-toastify";
import axiosInstance from "../../../utils/axiosInstance";
import { AutocompleteInput } from "../../../components/forms/AutocompleteInput";
import RecruiterSelect from "../../../components/recruiter/RecruiterSelect";
import FormLabel from "../../../components/forms/FormLabel";
import OnboardingLayout from "../../../components/layout/onboardingLayout";
import DeleteModal from "../../../components/modal/DeleteModal";
import {
  SKILL_CATEGORY_OPTIONS,
  experienceOptions,
  normalizeSkillCategory,
  isValidSkillCategory,
} from "../../../data/skillsData";
import { SKILL_SUGGESTIONS } from "../../../utils/checksFormat";
import {
  getPortaledMenuStyle,
  usePortaledMenu,
} from "../../../hooks/usePortaledMenu";

const CATEGORY_META = {
  Internship: {
    icon: FaSeedling,
    iconColor: "text-teal-600",
    badgeClass: "bg-teal-50 text-teal-700 border border-teal-200",
  },
  "Entry-Level": {
    icon: FaRocket,
    iconColor: "text-blue-600",
    badgeClass: "bg-blue-50 text-blue-700 border border-blue-200",
  },
  Junior: {
    icon: FaGraduationCap,
    iconColor: "text-[#16730F]",
    badgeClass: "bg-[#EAF4E9] text-[#16730F] border border-[#16730F]/20",
  },
  "Mid-Level": {
    icon: FaUserTie,
    iconColor: "text-amber-600",
    badgeClass: "bg-amber-50 text-amber-800 border border-amber-200",
  },
  Senior: {
    icon: FaStar,
    iconColor: "text-orange-600",
    badgeClass: "bg-orange-50 text-orange-700 border border-orange-200",
  },
  Lead: {
    icon: FaStar,
    iconColor: "text-emerald-700",
    badgeClass: "bg-emerald-50 text-emerald-800 border border-emerald-200",
  },
  Manager: {
    icon: FaBriefcase,
    iconColor: "text-indigo-600",
    badgeClass: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  },
  Director: {
    icon: FaCrown,
    iconColor: "text-purple-600",
    badgeClass: "bg-purple-50 text-purple-700 border border-purple-200",
  },
  "Executive (C-Level)": {
    icon: FaCrown,
    iconColor: "text-rose-600",
    badgeClass: "bg-rose-50 text-rose-700 border border-rose-200",
  },
};

// Autocomplete Input Component for Skills
const AutocompleteSkillInput = ({
  value,
  onChange,
  placeholder,
  suggestions,
  onAddNew,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef(null);
  const { triggerRef, menuRef, menuPos } = usePortaledMenu({
    isOpen: showSuggestions,
    onClose: () => setShowSuggestions(false),
    maxHeight: 240,
    extraContainRefs: [wrapperRef],
  });

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange(e);

    if (newValue.trim()) {
      const filtered = suggestions.filter((suggestion) =>
        suggestion.toLowerCase().includes(newValue.toLowerCase()),
      );
      setFilteredSuggestions(filtered.slice(0, 10));
      setShowSuggestions(true);
    } else {
      setFilteredSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (suggestion) => {
    setInputValue(suggestion);
    onChange({ target: { value: suggestion } });
    setShowSuggestions(false);
  };

  const handleAddNew = () => {
    if (inputValue.trim()) {
      handleSelectSuggestion(inputValue.trim());
      if (onAddNew) onAddNew(inputValue.trim());
      toast.success(`Added new skill: ${inputValue}`);
    }
  };

  return (
    <div
      ref={wrapperRef}
      className="relative w-full"
      style={{ position: "relative", zIndex: 20 }}
    >
      <input
        ref={triggerRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onFocus={() => {
          if (inputValue.trim()) {
            const filtered = suggestions.filter((suggestion) =>
              suggestion.toLowerCase().includes(inputValue.toLowerCase()),
            );
            setFilteredSuggestions(filtered.slice(0, 10));
            setShowSuggestions(true);
          } else {
            setFilteredSuggestions(suggestions.slice(0, 10));
            setShowSuggestions(true);
          }
        }}
        placeholder={placeholder}
        className="w-full h-12 border-2 rounded-[10px] pl-4 pr-10 focus:outline-1 focus:outline-[#16730F] transition-all bg-white"
      />
      {inputValue && (
        <FaCheck className="absolute right-3 top-1/2 -translate-y-1/2 text-[#16730F] text-lg pointer-events-none" />
      )}

      {showSuggestions &&
        menuPos &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            className="bg-white border border-gray-200 rounded-xl shadow-lg overflow-y-auto nfl-scroll"
            style={{
              ...getPortaledMenuStyle(menuPos),
              maxHeight: menuPos.maxHeight,
            }}
          >
            {filteredSuggestions.length > 0 ? (
              <>
                {filteredSuggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    onClick={() => handleSelectSuggestion(suggestion)}
                    className="px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-700 transition-colors"
                  >
                    {suggestion}
                  </div>
                ))}
                {inputValue.trim() &&
                  !filteredSuggestions.includes(inputValue.trim()) && (
                    <div
                      onClick={handleAddNew}
                      className="px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm text-[#16730F] font-medium transition-colors flex items-center gap-2 border-t border-gray-100"
                    >
                      <FaPlus className="text-xs" />
                      Add &quot;{inputValue}&quot;
                    </div>
                  )}
              </>
            ) : (
              inputValue.trim() && (
                <div
                  onClick={handleAddNew}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-sm text-[#16730F] font-medium transition-colors flex items-center gap-2"
                >
                  <FaPlus className="text-xs" />
                  Add &quot;{inputValue}&quot;
                </div>
              )
            )}
          </div>,
          document.body,
        )}
    </div>
  );
};

function Skills() {
  const navigate = useNavigate();
  const { currentStep, isEditMode, cvData, getPath, refreshCvData } =
    useOutletContext();
  const [skillToDelete, setSkillToDelete] = useState(null);
  const [deletingSkill, setDeletingSkill] = useState(false);
  const [updatingSkillKey, setUpdatingSkillKey] = useState(null);

  const handleStepClick = (path) => {
    navigate(path);
  };
  const steps = [
    "Bio",
    "Education",
    "Skills",
    "Work history",
    "Certificate",
    "Links",
    "Job Type",
  ];

  const [skillsData, setSkillsData] = useState({
    userId: "",
    skillSector: "",
    category: "",
    experience: "",
  });

  const [allFilled, setAllFilled] = useState(false);
  const { user } = useAuth();
  const [allSkill, setAllSkill] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [skillSuggestionsList, setSkillSuggestionsList] =
    useState(SKILL_SUGGESTIONS);

  // Load existing skills data when in edit mode and strip any invalid legacy categories
  useEffect(() => {
    if (
      isEditMode &&
      cvData?.skills &&
      cvData.skills.length > 0 &&
      !dataLoaded
    ) {
      const existingSkills = cvData.skills.map((skill) => ({
        id: skill.id,
        userId: user?.id,
        skillSector: skill.skill_sector,
        category: normalizeSkillCategory(skill.category) || "",
        experience: skill.experience,
      }));
      setAllSkill(existingSkills);
      setDataLoaded(true);
    }
  }, [isEditMode, cvData, user?.id, dataLoaded]);

  useEffect(() => {
    setSkillsData((prev) => ({ ...prev, userId: user?.id || "" }));
  }, [user?.id]);

  useEffect(() => {
    setAllFilled(
      Boolean(
        String(skillsData.skillSector || "").trim() &&
          isValidSkillCategory(skillsData.category) &&
          String(skillsData.experience || "").trim(),
      ),
    );
  }, [skillsData.skillSector, skillsData.category, skillsData.experience]);

  const clearForm = () => {
    setSkillsData((prev) => ({
      ...prev,
      skillSector: "",
      category: "",
      experience: "",
    }));
  };

  const location = useLocation();

  const { email, firstName, lastName, role, mode, followings } =
    location.state || {};

  const handleExistingSkillCategoryChange = async (idx, rawValue) => {
    const validCategory = normalizeSkillCategory(rawValue);
    if (!validCategory) return;

    const target = allSkill[idx];
    if (!target) return;

    const updatedItem = { ...target, category: validCategory };
    setAllSkill((prev) =>
      prev.map((item, i) => (i === idx ? updatedItem : item)),
    );

    if (target.id && user?.id) {
      const key = `${target.id}-${idx}`;
      setUpdatingSkillKey(key);
      try {
        await axiosInstance.put(
          `/api/cv-builder/skills/${user.id}/${target.id}`,
          updatedItem,
        );
        refreshCvData?.();
        toast.success(`Updated category for ${target.skillSector}`);
      } catch (err) {
        console.error("Error updating skill category:", err);
        toast.error("Failed to update category. Try again.");
      } finally {
        setUpdatingSkillKey(null);
      }
    }
  };

  const addMore = async () => {
    const validCategory = normalizeSkillCategory(skillsData.category);
    if (!allFilled || !validCategory) {
      toast.error(
        "Please complete all fields and select a category from the list",
      );
      return;
    }

    const newEntry = {
      userId: user?.id,
      skillSector: skillsData.skillSector.trim(),
      category: validCategory,
      experience: skillsData.experience,
    };

    const isDuplicate = allSkill.some(
      (item) =>
        item.skillSector.toLowerCase() === newEntry.skillSector.toLowerCase() &&
        item.category === newEntry.category,
    );

    if (isDuplicate) {
      toast.warning("This skill entry already exists");
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await axiosInstance.post(
        `/api/cv-builder/skills/`,
        newEntry,
      );
      const savedId = data?.data?.id;
      setAllSkill((prev) => [...prev, { ...newEntry, id: savedId }]);
      if (!skillSuggestionsList.includes(newEntry.skillSector)) {
        setSkillSuggestionsList((prev) => [...prev, newEntry.skillSector]);
      }
      clearForm();
      refreshCvData?.();
      toast.success("Skill saved!");
    } catch (err) {
      console.error("Error saving skill:", err);
      toast.error("Failed to save skill. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryIcon = (categoryName) => {
    const canonical = normalizeSkillCategory(categoryName);
    const meta = canonical ? CATEGORY_META[canonical] : null;
    if (!meta) return null;
    const Icon = meta.icon;
    return <Icon className={`text-base ${meta.iconColor}`} />;
  };

  const getCategoryBadgeColor = (categoryName) => {
    const canonical = normalizeSkillCategory(categoryName);
    return (
      (canonical && CATEGORY_META[canonical]?.badgeClass) ||
      "bg-gray-100 text-gray-700"
    );
  };

  return (
    <OnboardingLayout
      steps={steps}
      currentStep={currentStep}
      handleStepClick={handleStepClick}
      getPath={getPath}
      isEditMode={isEditMode}
    >
      <div className="max-w-3xl mx-auto mt-6 px-4 text-[#16730F] text-2xl font-semibold">
        Skills
      </div>
      <p className="max-w-3xl mx-auto px-4 text-[#333] text-sm mb-6">
        Highlight what you&apos;re great at. This helps employers match you to
        the right role
      </p>

      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-visible">
        <div className="bg-[#fff] overflow-visible p-3 rounded-2xl space-y-1">
          <div className="bg-[#fff] rounded-2xl p-4">
            <FormLabel
              label="SKILL"
              required={true}
              tooltip="Specific technical or professional skills you possess (e.g. React, Project Management)"
            />
            <p className="text-[11px] text-gray-500 mb-2">
              Enter or select a skill name, choose a category from the list,
              then use add more button
            </p>
            <AutocompleteSkillInput
              value={skillsData.skillSector}
              onChange={(e) =>
                setSkillsData((prev) => ({
                  ...prev,
                  skillSector: e.target.value,
                }))
              }
              placeholder="Enter or select skill name"
              suggestions={skillSuggestionsList}
            />
          </div>

          <div className="bg-[#fff] rounded-2xl p-4 flex flex-col sm:flex-row gap-4">
            <div className="flex-1 min-w-0">
              <FormLabel
                label="CATEGORY"
                required={true}
                tooltip="Select your proficiency or career level for this skill from the provided list"
              />
              <RecruiterSelect
                id="skill-category-select"
                name="category"
                value={skillsData.category}
                onChange={(e) =>
                  setSkillsData((prev) => ({
                    ...prev,
                    category: normalizeSkillCategory(e.target.value) || "",
                  }))
                }
                options={SKILL_CATEGORY_OPTIONS}
                placeholder="Select category"
                searchable={false}
                editable={false}
                creatable={false}
              />
            </div>
            <div className="flex-1 min-w-0">
              <FormLabel
                label="YEARS OF EXPERIENCE"
                required={true}
                tooltip="Number of years you have actively practiced or worked with this skill"
              />
              <AutocompleteInput
                value={skillsData.experience}
                onChange={(e) =>
                  setSkillsData((prev) => ({
                    ...prev,
                    experience: e.target.value,
                  }))
                }
                placeholder="Enter or select years of experience"
                formName="skills"
                fieldName="experience"
                staticOptions={experienceOptions}
              />
            </div>
          </div>

          <div className="max-w-full md:max-w-2xs mx-2 bg-[#00000040] mt-3 rounded-2xl flex flex-col sm:flex-row gap-4">
            <div className="flex-1 flex items-end">
              <button
                type="button"
                onClick={addMore}
                disabled={!allFilled}
                className={`flex-1 h-16 flex items-center justify-center gap-2 text-white border-2 rounded-lg text-sm ${
                  allFilled
                    ? "bg-[#16730F] cursor-pointer border-[#16730F] hover:bg-[#145a0c]"
                    : "bg-transparent border-[#F5F5F5]"
                }`}
              >
                ADD MORE <FaPlus />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Display Added Skills */}
      {allSkill.length > 0 && (
        <div className="max-w-3xl mx-auto mt-8">
          <h3 className="text-lg font-semibold text-[#16730F] mb-4 px-4">
            Your Skills ({allSkill.length})
          </h3>
          <div className="space-y-3 px-4">
            {allSkill.map((item, idx) => {
              const validCategory = normalizeSkillCategory(item.category);
              const isUpdating = updatingSkillKey === `${item.id}-${idx}`;

              return (
                <div
                  key={item.id ?? `${item.skillSector}-${idx}`}
                  className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h4 className="font-bold text-[#16730F] text-lg">
                          {item.skillSector}
                        </h4>
                        {validCategory ? (
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-medium ${getCategoryBadgeColor(validCategory)}`}
                          >
                            {validCategory}
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                            Select category
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-gray-600">
                        {validCategory && getCategoryIcon(validCategory)}
                        <span className="text-sm">
                          {item.experience}{" "}
                          {parseInt(item.experience, 10) === 1
                            ? "year"
                            : "years"}{" "}
                          of experience
                        </span>
                      </div>

                      {!validCategory && (
                        <div className="mt-3 max-w-xs">
                          <p className="text-xs text-amber-700 mb-1.5 font-medium">
                            Choose a valid category from the list:
                          </p>
                          <RecruiterSelect
                            id={`skill-item-category-${idx}`}
                            name={`skill-category-${idx}`}
                            value=""
                            onChange={(e) =>
                              handleExistingSkillCategoryChange(
                                idx,
                                e.target.value,
                              )
                            }
                            options={SKILL_CATEGORY_OPTIONS}
                            placeholder={
                              isUpdating ? "Saving..." : "Select category"
                            }
                            disabled={isUpdating}
                            searchable={false}
                            editable={false}
                            creatable={false}
                            closeBtn={false}
                          />
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSkillToDelete({ item, idx })}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors self-start cursor-pointer"
                      aria-label="Delete skill"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <NavigationButtons
        isFormComplete={true}
        isEditMode={isEditMode}
        onBack={() => {
          if (isEditMode) {
            navigate(getPath(currentStep - 1));
          } else {
            navigate(-1);
          }
        }}
        onNext={async () => {
          let skillsToSave = [...allSkill];

          if (allFilled) {
            const validCategory = normalizeSkillCategory(skillsData.category);
            if (validCategory) {
              const currentEntry = {
                userId: user?.id,
                skillSector: skillsData.skillSector.trim(),
                category: validCategory,
                experience: skillsData.experience,
              };

              const exists = skillsToSave.some(
                (item) =>
                  item.skillSector.toLowerCase() ===
                    currentEntry.skillSector.toLowerCase() &&
                  item.category === currentEntry.category,
              );

              if (!exists) {
                skillsToSave.push(currentEntry);
              }
            }
          }

          if (skillsToSave.length === 0) {
            toast.error("Please add at least one skill before continuing.");
            return;
          }

          const missingCategorySkill = skillsToSave.find(
            (item) => !isValidSkillCategory(item.category),
          );
          if (missingCategorySkill) {
            toast.error(
              `Please select a category from the list for "${missingCategorySkill.skillSector}".`,
            );
            return;
          }

          setIsLoading(true);

          try {
            for (const item of skillsToSave) {
              const normalizedItem = {
                ...item,
                category: normalizeSkillCategory(item.category),
              };
              if (item.id) {
                await axiosInstance.put(
                  `/api/cv-builder/skills/${user?.id}/${item.id}`,
                  normalizedItem,
                );
              } else {
                await axiosInstance.post(
                  `/api/cv-builder/skills/`,
                  normalizedItem,
                );
              }
            }
            setIsLoading(false);
            toast.success("Skills saved successfully!");

            if (isEditMode) {
              navigate(getPath(currentStep + 1));
            } else {
              navigate("/work-history", {
                state: {
                  email,
                  firstName,
                  lastName,
                  role,
                  mode,
                  followings,
                },
              });
            }
          } catch (err) {
            setIsLoading(false);
            console.error("Error:", err);
            toast.error("Failed to save Skills. Try again.");
          }
        }}
        showSkip={true}
        onSkip={() => {
          if (isEditMode) {
            navigate(getPath(currentStep + 1));
          } else {
            navigate("/work-history", {
              state: {
                email,
                firstName,
                lastName,
                role,
                mode,
                followings,
              },
            });
          }
        }}
      />

      <Loader show={isLoading} />

      <DeleteModal
        isOpen={Boolean(skillToDelete)}
        onClose={() => setSkillToDelete(null)}
        onConfirm={async () => {
          if (!skillToDelete) return;
          const { item, idx } = skillToDelete;
          setDeletingSkill(true);
          try {
            if (item.id) {
              await axiosInstance.delete(
                `/api/cv-builder/skills/${user?.id}/${item.id}`,
              );
              toast.success("Skill deleted successfully!");
            }
            setAllSkill((prev) => prev.filter((_, i) => i !== idx));
            refreshCvData?.();
            setSkillToDelete(null);
          } catch (err) {
            console.error("Error deleting skill:", err);
            toast.error("Failed to delete skill");
          } finally {
            setDeletingSkill(false);
          }
        }}
        title="Delete Skill"
        message={
          skillToDelete?.item?.skillSector
            ? `Are you sure you want to delete "${skillToDelete.item.skillSector}"? This action cannot be undone.`
            : "Are you sure you want to delete this skill? This action cannot be undone."
        }
        confirmText="Delete"
        isLoading={deletingSkill}
      />
    </OnboardingLayout>
  );
}

export default Skills;
