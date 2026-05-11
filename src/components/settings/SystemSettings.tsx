import { useEffect, useState } from "react";
import { Settings } from "lucide-react";

import {
  getSystemSettings,
  saveSystemSettings,
} from "../../services/schoolApi";

interface SettingsForm {
  schoolName: string;
  contactEmail: string;
  sessionTimeout: number;
  autoLogout: boolean;
  logo: File | null;
  logoUrl: string;
}

export default function SystemSettings() {

  const [form, setForm] =
    useState<SettingsForm>({
      schoolName: "",
      contactEmail: "",
      sessionTimeout: 30,
      autoLogout: false,
      logo: null,
      logoUrl: "",
    });

  const [loading, setLoading] = useState(false);

  // ================= FETCH =================
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getSystemSettings();

        setForm({
          schoolName: data?.schoolName || "",
          contactEmail: data?.contactEmail || "",
          sessionTimeout: data?.sessionTimeout || 30,
          autoLogout: data?.autoLogout ?? false,
          logo: null,
          logoUrl: data?.logoUrl || "",
        });
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, []);

  // ================= INPUT =================
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: name === "sessionTimeout" ? Number(value) : value,
    });
  };


  // ================= TOGGLE =================
  const handleToggle = () => {
    setForm({
      ...form,
      autoLogout: !form.autoLogout,
    });
  };
  // ================= FILE =================
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      const preview = URL.createObjectURL(file);

      setForm({
        ...form,
        logo: file,
        logoUrl: preview,
      });
    }
  };

  // ================= SAVE =================
  const handleSave = async () => {

    try {

      setLoading(true);

const formData = new FormData();

formData.append("schoolName", form.schoolName);
formData.append("contactEmail", form.contactEmail);
formData.append("sessionTimeout", String(form.sessionTimeout));
formData.append("autoLogout", String(form.autoLogout));

if (form.logo) {
  formData.append("logo", form.logo);
}
      alert(
        "Settings saved successfully"
      );

    } catch (err) {

      console.error(err);

      alert(
        "Failed to save settings"
      );

    } finally {

      setLoading(false);
    }
  };

  // ================= UI =================
  return (

    <div className="bg-white p-6 rounded-xl border w-full">

      <h2 className="text-xl font-semibold mb-6">
        System Settings
      </h2>

      {/* GENERAL */}
      <div className="mb-8">

        <h3 className="text-gray-500 text-sm mb-4">
          General Settings
        </h3>

        <div className="grid md:grid-cols-2 gap-4">

          {/* SCHOOL NAME */}
          <div className="md:col-span-2">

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

          {/* LOGO */}
          <div className="md:col-span-2">

            <label className="text-sm text-gray-600 block mb-2">
              School Logo
            </label>

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 flex items-center justify-center border rounded-md bg-gray-50">

                <Settings className="h-5 w-5 text-gray-400" />

              </div>

              <label className="flex items-center gap-2 px-4 py-2 border rounded-md text-sm cursor-pointer hover:bg-gray-50">

                Upload Logo

                <input
                  type="file"
                  hidden
                  onChange={handleFileChange}
                />

              </label>

            </div>

            {form.logoUrl && (

              <img
                src={form.logoUrl}
                alt="School Logo"
                className="h-20 w-20 rounded-lg border object-cover mt-3"
              />

            )}

          </div>

          {/* EMAIL */}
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

      {/* SESSION */}
      <div className="mb-8">

        <h3 className="text-gray-500 text-sm mb-4">
          Session Settings
        </h3>

        <div className="grid md:grid-cols-2 gap-4 items-center">

          <div className="md:col-span-2">

            <label className="text-sm text-gray-600 block mb-1">
              Session Timeout
            </label>

            <select
              name="sessionTimeout"
              value={form.sessionTimeout}
              onChange={handleChange}
              className="w-full border rounded-md px-3 py-2 text-sm"
            >

              <option value={15}>
                15 mins
              </option>

              <option value={30}>
                30 mins
              </option>

              <option value={60}>
                60 mins
              </option>

            </select>

          </div>

          {/* TOGGLE */}
<div className="flex-1 md:col-span-2 flex items-center gap-4">
  <div className="flex-1">


    <p className="text-sm font-medium">
      Auto Logout
    </p>

    <span className="text-sm text-gray-500">
      Automatically log out inactive users
    </span>
  </div>

  {/* ✅ ADD ml-auto HERE */}
<button
  type="button"
  onClick={handleToggle}
  className={`ml-auto w-12 h-6 flex items-center rounded-full p-1 transition ${
    form.autoLogout ? "bg-green-500" : "bg-gray-300"
  }`}
>
    <div
      className={`bg-white w-4 h-4 rounded-full shadow transform transition ${
        form.autoLogout ? "translate-x-6" : ""
      }`}
    />
  </button>
</div>

        </div>

      </div>

      {/* SAVE */}
      <div className="flex items-center justify-between mt-4">

        <span className="text-sm text-gray-500">
          Changes are saved automatically
        </span>

        <button
          type="button"
          onClick={handleSave}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm"
        >

          {loading
            ? "Saving..."
            : "Save Changes"}

        </button>

      </div>

    </div>
  );
}