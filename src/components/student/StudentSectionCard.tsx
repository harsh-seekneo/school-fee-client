import type { ReactNode } from 'react'

type StudentSectionCardProps = {
  title: string
  description?: string
  children: ReactNode
}

export default function StudentSectionCard({
  title,
  description,
  children,
}: StudentSectionCardProps) {
  return (
    <section className="rounded-[16px] border border-[#e5e7eb] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="mb-5">
        <h2 className="text-[15px] font-semibold text-[#111827]">{title}</h2>
        {description ? <p className="mt-1 text-[12px] text-[#6b7280]">{description}</p> : null}
      </div>
      {children}
    </section>
  )
}