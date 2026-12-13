import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { updateUser } from "../../features/auth/authSlice";
import { FaBuilding, FaIndustry, FaShareAlt } from "react-icons/fa";
import NavigationButtons from "../../components/NavigationButtons";
import useRecruiterProfile from "../../services/recruiterProfile";
import OnboardingLayout from "../../components/layout/onboardingLayout";
import {
  RecruiterFormShell,
  RecruiterPageHero,
  RecruiterSelect,
  RecruiterTextField,
} from "../../components/recruiter/recruiterOnboardingUi";
import { RECRUITER_ONBOARDING_STEPS } from "../../components/recruiter/recruiterOnboardingSteps";
import {
  COMPANY_AGE_OPTIONS,
  COMPANY_EMPLOYEE_COUNT_OPTIONS,
  COMPANY_SECTOR_OPTIONS,
  COMPANY_TYPE_OPTIONS,
  extractCompanyMeta,
} from "../../constants/companyProfileOptions";

const validateLinkedIn = (url) => {
  if (!url?.trim()) return true;
  return /^(https?:\/\/)?(www\.)?linkedin\.com\/(in|company)\/[\w-]+\/?$/i.test(
    url.trim(),
  );
};

const validateTwitter = (url) => {
  if (!url?.trim()) return true;
  return /^(https?:\/\/)?(www\.)?(twitter\.com|x\.com)\/[\w]+\/?$/i.test(
    url.trim(),
  );
};

const validateInstagram = (url) => {
  if (!url?.trim()) return true;
  return /^(https?:\/\/)?(www\.)?instagram\.com\/[\w.]+\/?$/i.test(url.trim());
};

const SOCIAL_FIELDS = [
  {
    name: "linkedin",
    label: "LINKEDIN",
    placeholder: "linkedin.com/company/your-company",
    hint: "Company LinkedIn page or your recruiter profile.",
    validate: validateLinkedIn,
    errorMessage:
      "Please enter a valid LinkedIn URL (e.g., linkedin.com/company/your-company)",
  },
  {
    name: "twitter",
    label: "X (TWITTER)",
    placeholder: "x.com/yourcompany",
    hint: "Your company X profile.",
    validate: validateTwitter,
    errorMessage: "Please enter a valid X URL (e.g., x.com/yourcompany)",
  },
  {
    name: "instagram",
    label: "INSTAGRAM",
    placeholder: "instagram.com/yourcompany",
    hint: "Your company Instagram handle.",
    validate: validateInstagram,
    errorMessage:
      "Please enter a valid Instagram URL (e.g., instagram.com/yourcompany)",
  },
];

const CompanyDetails = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentStep, isEditMode, recruiterData, getPath } =
    useOutletContext();
  const location = useLocation();
  const isIndividual = location.pathname.includes("individual");
  const [dataLoaded, setDataLoaded] = useState(false);
  const [formData, setFormData] = useState(() => {
    let stored = {};
    try {
      stored = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      stored = {};
    }
    const meta = extractCompanyMeta(stored);
    return {
      full_name: "",
      sector: meta.sector,
      employee_count: meta.employeeCount,
      company_age: meta.companyAge,
      company_type: meta.companyType,
      website: "",
      linkedin: "",
      twitter: "",
      instagram: "",
    };
  });
  const [socialErrors, setSocialErrors] = useState({
    linkedin: "",
    twitter: "",
    instagram: "",
  });

  const { updateCompanyDetails } = useRecruiterProfile();

  const handleStepClick = (path) => {
    if (path) navigate(path);
  };

  useEffect(() => {
    if (isEditMode && recruiterData && !dataLoaded) {
      let stored = {};
      try {
        stored = JSON.parse(localStorage.getItem("user") || "{}");
      } catch {
        stored = {};
      }
      const apiMeta = extractCompanyMeta(recruiterData);
      const localMeta = extractCompanyMeta(stored);

      setFormData({
        full_name: recruiterData.company_name || recruiterData.companyName || "",
        sector: apiMeta.sector || localMeta.sector,
        employee_count: apiMeta.employeeCount || localMeta.employeeCount,
        company_age: apiMeta.companyAge || localMeta.companyAge,
        company_type: apiMeta.companyType || localMeta.companyType,
        website: recruiterData.website || "",
        linkedin: recruiterData.linkedin_url || recruiterData.linkedin || "",
        twitter: recruiterData.twitter_url || recruiterData.twitter || "",
        instagram: recruiterData.instagram_url || recruiterData.instagram || "",
      });
      setDataLoaded(true);
    }
  }, [isEditMode, recruiterData, dataLoaded]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (socialErrors[name]) {
      setSocialErrors({ ...socialErrors, [name]: "" });
    }
  };

  const validateSocialField = (field, value) => {
    if (!value.trim()) return "";
    return field.validate(value) ? "" : field.errorMessage;
  };

  const handleSocialBlur = (fieldName) => {
    const field = SOCIAL_FIELDS.find((item) => item.name === fieldName);
    if (!field) return;
    setSocialErrors((prev) => ({
      ...prev,
      [fieldName]: validateSocialField(field, formData[fieldName]),
    }));
  };

  const isFormComplete =
    formData.full_name.trim() !== "" &&
    formData.sector.trim() !== "" &&
    formData.employee_count.trim() !== "" &&
    formData.company_age.trim() !== "";

  const handleNextStep = async () => {
    if (!formData.full_name.trim()) {
      toast.error("Please enter your company name.");
      return;
    }
    if (!formData.sector.trim()) {
      toast.error("Please select your company sector / industry.");
      return;
    }
    if (!formData.employee_count.trim()) {
      toast.error("Please select your number of employees.");
      return;
    }
    if (!formData.company_age.trim()) {
      toast.error("Please select the age of your company.");
      return;
    }

    const nextSocialErrors = SOCIAL_FIELDS.reduce((acc, field) => {
      acc[field.name] = validateSocialField(field, formData[field.name]);
      return acc;
    }, {});

    setSocialErrors(nextSocialErrors);

    const firstSocialError = Object.values(nextSocialErrors).find(Boolean);
    if (firstSocialError) {
      toast.error(firstSocialError);
      return;
    }

    const submitData = async () => {
      const company_name = formData.full_name.trim();
      const sector = formData.sector.trim();
      const employee_count = formData.employee_count.trim();
      const company_age = formData.company_age.trim();
      const company_type = formData.company_type.trim();
      const website = formData.website.trim();
      const linkedin = formData.linkedin.trim();
      const twitter = formData.twitter.trim();
      const instagram = formData.instagram.trim();

      await updateCompanyDetails({
        company_name,
        sector,
        industry_sector: sector,
        industry: sector,
        employee_count,
        company_size: employee_count,
        number_of_employees: employee_count,
        company_age,
        age_of_company: company_age,
        ...(company_type ? { company_type, organization_type: company_type } : {}),
        website,
        linkedin,
        twitter,
        instagram,
      });

      const companyPatch = {
        company_name,
        companyName: company_name,
        sector,
        industry_sector: sector,
        employee_count,
        company_size: employee_count,
        company_age,
        age_of_company: company_age,
        company_type: company_type || null,
        website,
        linkedin_url: linkedin,
        twitter_url: twitter,
        instagram_url: instagram,
      };

      dispatch(updateUser(companyPatch));
      try {
        const stored = JSON.parse(localStorage.getItem("user") || "{}");
        localStorage.setItem("user", JSON.stringify({ ...stored, ...companyPatch }));
      } catch {
        /* ignore storage failures */
      }

      return "Company details saved successfully!";
    };

    try {
      await toast.promise(submitData(), {
        pending: "Saving company details...",
        success: "Company details saved successfully!",
        error: {
          render({ data }) {
            return `Save failed: ${data}`;
          },
        },
      });

      // if (isEditMode) {
      //   navigate(getPath(currentStep + 1));
      // } else {
      //   navigate("/corporate/location");
      // }

      const isIndividual = location.pathname.includes("individual");
      if (isEditMode) {
        navigate(getPath(currentStep + 1));
      } else {
        navigate(isIndividual ? "/individual/location" : "/corporate/location");
      }
    } catch (error) {
      console.error(error);
    }
  };

  // const handleSkip = () => {
  //   if (isEditMode) {
  //     navigate(getPath(currentStep + 1));
  //   } else {
  //     navigate("/corporate/location");
  //   }
  // };

  const handleSkip = () => {
    if (isEditMode) {
      navigate(getPath(currentStep + 1));
    } else {
      navigate(isIndividual ? "/individual/location" : "/corporate/location");
    }
  };

  return (
    <OnboardingLayout
      steps={RECRUITER_ONBOARDING_STEPS}
      currentStep={currentStep}
      handleStepClick={handleStepClick}
      getPath={getPath}
      isEditMode={isEditMode}
    >
      <div className="pb-20">
        <div className="max-w-3xl mx-auto px-4">
          <RecruiterPageHero
            icon={FaBuilding}
            eyebrow="Your organization"
            title="Company details"
            description="Share your company profile, sector, size, and years in operation so talent and partners can discover and send targeted pitches to you."
          />

          <RecruiterFormShell
            icon={FaBuilding}
            sectionTitle="Business information"
            sectionHint="Use the legal name that matches your verification documents."
          >
            <RecruiterTextField
              label="COMPANY NAME"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="Enter your registered company name"
              required
              hint="Must match legal documents used for verification."
            />
            <RecruiterTextField
              label="COMPANY WEBSITE"
              name="website"
              type="url"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://www.yourcompany.com"
              optional
              hint="Adds credibility to your recruiter profile."
            />
          </RecruiterFormShell>

          <div className="mt-6">
            <RecruiterFormShell
              icon={FaIndustry}
              sectionTitle="Sector, size & company profile"
              sectionHint="Helps jobseekers and partners target relevant pitches to organizations like yours."
            >
              <RecruiterSelect
                label="INDUSTRY / SECTOR"
                name="sector"
                value={formData.sector}
                onChange={handleChange}
                options={COMPANY_SECTOR_OPTIONS}
                placeholder="Select or type your company sector"
                required
                searchable
                creatable
                hint="Primary industry sector your organization operates in (e.g. Fintech, Technology, Healthcare)."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <RecruiterSelect
                  label="NUMBER OF EMPLOYEES"
                  name="employee_count"
                  value={formData.employee_count}
                  onChange={handleChange}
                  options={COMPANY_EMPLOYEE_COUNT_OPTIONS}
                  placeholder="Select company size"
                  required
                  hint="Total headcount across your organization."
                />

                <RecruiterSelect
                  label="AGE OF THE COMPANY"
                  name="company_age"
                  value={formData.company_age}
                  onChange={handleChange}
                  options={COMPANY_AGE_OPTIONS}
                  placeholder="Select years in operation"
                  required
                  hint="How long the organization has been active (e.g. 0-4, 5-10 years)."
                />
              </div>

              <RecruiterSelect
                label="ORGANIZATION TYPE"
                name="company_type"
                value={formData.company_type}
                onChange={handleChange}
                options={COMPANY_TYPE_OPTIONS}
                placeholder="Select organization structure"
                optional
                searchable
                hint="Helps candidates understand your corporate structure."
              />
            </RecruiterFormShell>
          </div>

          <div className="mt-6">
            <RecruiterFormShell
              icon={FaShareAlt}
              sectionTitle="Social media handles"
              sectionHint="Optional — help candidates find and trust your brand online."
            >
              {SOCIAL_FIELDS.map((field) => (
                <div key={field.name}>
                  <RecruiterTextField
                    label={field.label}
                    name={field.name}
                    type="url"
                    value={formData[field.name]}
                    onChange={handleChange}
                    onBlur={() => handleSocialBlur(field.name)}
                    placeholder={field.placeholder}
                    optional
                    hint={field.hint}
                  />
                  {socialErrors[field.name] && (
                    <p className="text-xs text-red-500 mt-1">
                      {socialErrors[field.name]}
                    </p>
                  )}
                </div>
              ))}
            </RecruiterFormShell>
          </div>
        </div>

        <NavigationButtons
          showSkip={true}
          onSkip={handleSkip}
          isFormComplete={isFormComplete}
          isEditMode={isEditMode}
          onBack={() => {
            if (isEditMode) {
              navigate(getPath(currentStep - 1));
            } else {
              navigate(-1);
            }
          }}
          onNext={handleNextStep}
        />
      </div>
    </OnboardingLayout>
  );
};

export default CompanyDetails;
