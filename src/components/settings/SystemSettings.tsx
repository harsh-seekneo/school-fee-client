import { useEffect, useState } from 'react'
import { getSettings, updateSettings, patchSettings } from '../../api/settings'

export default function SystemSettings() {
const [form, setForm] = useState<any>({})
const [loading, setLoading] = useState(true)

useEffect(() => {
    async function fetchData() {
const res = await getSettings()
    setForm(res.data.data || {})
    setLoading(false)
    }
    fetchData()
}, [])

const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value })
}

const handleToggle = async () => {
    const updated = { autoLogout: !form.autoLogout }
    setForm({ ...form, ...updated })
    await patchSettings(updated)
}

const handleSave = async () => {
    await updateSettings(form)
    alert('Settings saved')
}

if (loading) return <p>Loading...</p>

return (
    <div className="bg-white p-6 rounded-xl border space-y-6">
    <h2 className="text-lg font-semibold">System Settings</h2>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <input
        name="schoolName"
        value={form.schoolName || ''}
        onChange={handleChange}
        placeholder="School Name"
        className="border p-2 rounded"
        />

        <input
        name="schoolCode"
        value={form.schoolCode || ''}
        onChange={handleChange}
        placeholder="School Code"
        className="border p-2 rounded"
        />

        <input
        name="contactEmail"
        value={form.contactEmail || ''}
        onChange={handleChange}
        placeholder="Email"
        className="border p-2 rounded"
        />

        <input
        type="number"
        name="sessionTimeout"
        value={form.sessionTimeout || 30}
        onChange={handleChange}
        className="border p-2 rounded"
        placeholder="Session Timeout"
        />
        </div>

        <div className="flex justify-between items-center">
        <span>Auto Logout</span>
        <input
        type="checkbox"
        checked={form.autoLogout}
        onChange={handleToggle}
        />
        </div>

        <button
        onClick={handleSave}
        className="bg-blue-600 text-white px-4 py-2 rounded"
        >
        Save Changes
        </button>
    </div>
)
}