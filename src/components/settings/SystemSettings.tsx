import { useEffect, useState } from "react";
import {
  getSettings,
  updateSettings,
  patchSettings,
} from "../../api/settings";

interface SettingsForm {
  schoolName: string;
  schoolCode?: string;
  contactEmail: string;
  sessionTimeout: number;
  autoLogout: boolean;
  logo?: File | null;
}

export default function SystemSettings() {
  const [form, setForm] = useState<SettingsForm>({
    schoolName: "",
    schoolCode: "",
    contactEmail: "",
    sessionTimeout: 30,
    autoLogout: false,
    logo: null,
  });

  const [loading, setLoading] = useState(false);

  // ✅ FETCH SETTINGS
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await getSettings();
        const data = res.data?.data || {};

        setForm({
          schoolName: data.schoolName || "",
          schoolCode: data.schoolCode || "",
          contactEmail: data.contactEmail || "",
          sessionTimeout: data.sessionTimeout || 30,
          autoLogout: data.autoLogout ?? false,
          logo: null,
        });
      } catch (err) {
        console.error(err);
      }
    }
    fetchData();
  }, []);

  // ✅ HANDLE INPUT
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: name === "sessionTimeout" ? Number(value) : value,
    });
  };

  // ✅ TOGGLE
  const handleToggle = async () => {
    const updatedValue = !form.autoLogout;
    setForm({ ...form, autoLogout: updatedValue });

    try {
      await patchSettings({ autoLogout: updatedValue });
    } catch (err) {
      console.error(err);
    }
  };

  // ✅ FILE UPLOAD
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setForm({ ...form, logo: e.target.files[0] });
    }
  };

  // ✅ SAVE
  const handleSave = async () => {
    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("schoolName", form.schoolName);
      formData.append("schoolCode", form.schoolCode || "");
      formData.append("contactEmail", form.contactEmail);
      formData.append("sessionTimeout", String(form.sessionTimeout));
      formData.append("autoLogout", String(form.autoLogout));

      if (form.logo) {
        formData.append("logo", form.logo);
      }

      await updateSettings(formData);

      alert("Settings saved successfully");
    } catch (err) {
      console.error(err);
      alert("Error saving settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border max-w-4xl">
      <h2 className="text-xl font-semibold mb-6">System Settings</h2>

      {/* ================= GENERAL ================= */}
      <div className="mb-8">
        <h3 className="text-gray-500 text-sm mb-4">General Settings</h3>

        <div className="grid md:grid-cols-2 gap-4">
          {/* School Name */}
          <div>
            <label className="text-sm text-gray-600 block mb-1">
              School Name
            </label>
            <input
              name="schoolName"
              value={form.schoolName}
              onChange={handleChange}
              className="w-full border rounded-md px-3 py-2 text-sm"
            />
          </div>

          {/* School Code */}
          <div>
            <label className="text-sm text-gray-600 block mb-1">
              School Code
            </label>
            <input
              name="schoolCode"
              value={form.schoolCode}
              onChange={handleChange}
              className="w-full border rounded-md px-3 py-2 text-sm"
            />
          </div>

          {/* Upload Logo (🔥 UPDATED UI) */}
          <div className="md:col-span-2">
            <label className="text-sm text-gray-600 block mb-2">
              School Logo
            </label>

            <div className="flex items-center gap-3">
              {/* Icon box */}
              <div className="w-10 h-10 flex items-center justify-center border rounded-md bg-gray-50">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M12 12V4m0 0l-3 3m3-3l3 3"
                  />
                </svg>
              </div>

              {/* Button */}
              <label className="flex items-center gap-2 px-4 py-2 border rounded-md text-sm cursor-pointer hover:bg-gray-50">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M12 12V4m0 0l-3 3m3-3l3 3"
                  />
                </svg>

                Upload Logo

                <input
                  type="file"
                  hidden
                  onChange={handleFileChange}
                />
              </label>
            </div>
          </div>

          {/* Email */}
          <div className="md:col-span-2">
            <label className="text-sm text-gray-600 block mb-1">
              Contact Email
            </label>
            <input
              name="contactEmail"
              value={form.contactEmail}
              onChange={handleChange}
              className="w-full border rounded-md px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>


      

      {/* ================= SESSION ================= */}
      <div className="mb-8">
        <h3 className="text-gray-500 text-sm mb-4">Session Settings</h3>

        <div className="grid md:grid-cols-2 gap-4 items-center">
          {/* Timeout */}
          <div>
            <label className="text-sm text-gray-600 block mb-1">
              Session Timeout
            </label>
            <select
              name="sessionTimeout"
              value={form.sessionTimeout}
              onChange={handleChange}
              className="w-full border rounded-md px-3 py-2 text-sm"
            >
              <option value={15}>15 mins</option>
              <option value={30}>30 mins</option>
              <option value={60}>60 mins</option>
            </select>
          </div>
          
          <br/>

          {/* Toggle */}
          <div className="flex justify-between items-center border rounded-lg p-4 mt-6 md:mt-0">
            <div>
              <p className="text-sm font-medium">Auto Logout</p>
              <p className="text-xs text-gray-500">
                Automatically log out inactive users
              </p>
            </div>

            <div
              onClick={handleToggle}
              className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition ${
                form.autoLogout ? "bg-green-500" : "bg-gray-300"
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow transform transition ${
                  form.autoLogout ? "translate-x-6" : ""
                }`}
              />
            </div>
          </div>
        </div>
      </div>

           {/* SAVE */} 
<div className="flex items-center justify-between mt-4">
  
  {/* LEFT TEXT */}
  <span className="text-sm text-gray-500">
    Changes are saved automatically
  </span>

  {/* RIGHT BUTTON */}
  <button
    onClick={handleSave}
    disabled={loading}
    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm"
  >
    {loading ? "Saving..." : "Save Changes"}
  </button>
</div>
    </div>
  );
}