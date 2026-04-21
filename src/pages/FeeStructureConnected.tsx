import { useEffect, useState } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import {
  listAcademicSessions,
  listClasses,
  type AcademicSessionRecord,
  type ClassRecord,
} from '../services/schoolApi'

export default function FeeStructureConnected() {
  const [classes, setClasses] = useState<ClassRecord[]>([])
  const [academicSessions, setAcademicSessions] = useState<AcademicSessionRecord[]>(
    [],
  )
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const [classList, academicSessionList] = await Promise.all([
          listClasses(),
          listAcademicSessions(),
        ])
        setClasses(classList)
        setAcademicSessions(academicSessionList)
      } catch (loadError: unknown) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Unable to load classes and academic sessions.',
        )
      } finally {
        setIsLoading(false)
      }
    }

    void loadData()
  }, [])

  return (
    <DashboardLayout
      title="Fee Structure"
      subtitle="Class and academic session records from the backend"
    >
      <div className="space-y-5">
        {error && (
          <div className="rounded-lg border border-[#fed7aa] bg-[#fff7ed] px-4 py-3 text-[12px] text-[#c2410c]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.25fr_0.75fr]">
          <section className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="border-b border-[#f0f1f4] px-4 py-3">
              <h2 className="text-[14px] font-semibold text-[#111827]">
                Classes
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left">
                <thead>
                  <tr className="border-b border-[#eef0f4] bg-[#fcfcfd] text-[11px] text-[#6b7280]">
                    <th className="px-4 py-3 font-medium">Class</th>
                    <th className="px-4 py-3 font-medium">Section</th>
                    <th className="px-4 py-3 font-medium">Academic Session</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <TableMessage message="Loading classes..." />
                  ) : classes.length > 0 ? (
                    classes.map((item) => (
                      <tr
                        key={item.id || `${item.name}-${item.section}`}
                        className="border-b border-[#f3f4f6] text-[12px] text-[#111827] last:border-b-0"
                      >
                        <td className="px-4 py-3.5 font-medium">{item.name}</td>
                        <td className="px-4 py-3.5">{item.section || '-'}</td>
                        <td className="px-4 py-3.5">
                          {item.academicSessionName || '-'}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-full bg-[#ecfdf3] px-2.5 py-1 text-[10px] font-medium text-[#16a34a]">
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <TableMessage message="No classes returned by the backend." />
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="border-b border-[#f0f1f4] px-4 py-3">
              <h2 className="text-[14px] font-semibold text-[#111827]">
                Academic Sessions
              </h2>
            </div>
            <div className="divide-y divide-[#f3f4f6]">
              {isLoading ? (
                <ListMessage message="Loading academic sessions..." />
              ) : academicSessions.length > 0 ? (
                academicSessions.map((session) => (
                  <div key={session.id || session.name} className="px-4 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[12px] font-semibold text-[#111827]">
                          {session.name}
                        </p>
                        <p className="mt-1 text-[11px] text-[#6b7280]">
                          {session.startDate || '-'} to {session.endDate || '-'}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#eef2ff] px-2.5 py-1 text-[10px] font-medium text-[#4f46e5]">
                        {session.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <ListMessage message="No academic sessions returned by the backend." />
              )}
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  )
}

function TableMessage({ message }: { message: string }) {
  return (
    <tr>
      <td colSpan={4} className="px-4 py-10 text-center text-[12px] text-[#9ca3af]">
        {message}
      </td>
    </tr>
  )
}

function ListMessage({ message }: { message: string }) {
  return <div className="px-4 py-10 text-center text-[12px] text-[#9ca3af]">{message}</div>
}
