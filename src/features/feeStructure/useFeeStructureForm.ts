import { useEffect, useMemo, useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import {
  createFeeStructure,
  updateFeeStructure,
} from './feeStructure.api'
import type {
  FeeStructureBuilderFormValues,
  FeeStructureDetails,
  FeeStructureFormComponentSelection,
  FeeStructureSectionFormData,
} from './feeStructure.types'

type Params = {
  mode: 'create' | 'edit'
  initialData?: FeeStructureDetails
  feeStructureId?: string
  onSuccess?: (data: FeeStructureDetails) => void
}

const defaultValues: FeeStructureBuilderFormValues = {
  name: '',
  code: '',
  applicabilityType: 'CLASS',
  academicSessionId: '',
  classId: '',
  frequency: 'ANNUAL',
  installmentAllowed: false,
  installmentCount: 1,
  status: 'DRAFT',
  sections: [
    {
      name: 'General Fees',
      components: [],
    },
  ],
  notes: '',
}

function mapDetails(data: FeeStructureDetails): FeeStructureBuilderFormValues {
  return {
    name: data.name,
    code: data.code,
    applicabilityType: data.applicabilityType,
    academicSessionId: data.academicSessionId,
    classId: data.classId,
    studentId: data.applicabilityType === 'STUDENT' ? data.studentId : undefined,
    frequency: data.frequency,
    installmentAllowed: data.installmentAllowed ?? false,
    installmentCount: data.installmentCount ?? 1,
    dueDate: data.dueDate,
    status: data.status,
    sections: data.sections ?? [],
    notes: data.notes,
  }
}

export function useFeeStructureForm({
  mode,
  initialData,
  feeStructureId,
  onSuccess,
}: Params) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const formDefaults = useMemo(() => {
    if (mode === 'edit' && initialData) {
      return mapDetails(initialData)
    }
    return defaultValues
  }, [initialData, mode])

  const form = useForm<FeeStructureBuilderFormValues>({
    defaultValues: formDefaults,
    mode: 'onChange',
  })

  const sectionsArray = useFieldArray({
    control: form.control,
    name: 'sections',
  })

  useEffect(() => {
    form.reset(formDefaults)
  }, [formDefaults, form])

  const submit = async () => {
    const values = form.getValues()

    if (!values.name || !values.code || !values.academicSessionId || !values.classId) return
    if (values.sections.length === 0 || values.sections.every(s => s.components.length === 0)) return

    try {
      setIsSubmitting(true)

      const payload = {
        name: values.name,
        code: values.code,
        applicabilityType: values.applicabilityType,
        academicSessionId: values.academicSessionId,
        classId: values.classId,
        studentId: values.applicabilityType === 'STUDENT' ? values.studentId : undefined,
        frequency: values.frequency,
        installmentAllowed: values.installmentAllowed,
        installmentCount: values.installmentCount,
        dueDate: values.dueDate,
        status: values.status,
        sections: values.sections,
        notes: values.notes,
      }

      if (mode === 'create') {
        const res = await createFeeStructure(payload)
        onSuccess?.(res)
      } else {
        if (!feeStructureId) throw new Error('ID required')

        const res = await updateFeeStructure(feeStructureId, payload)
        onSuccess?.(res)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleComponent = (
    sectionIndex: number,
    component: FeeStructureFormComponentSelection
  ) => {
    const sections = form.getValues('sections')
    const currentSection = sections[sectionIndex]

    if (!currentSection) return

    const current = currentSection.components

    const exists = current.find(
      (item) => item.feeComponentId === component.feeComponentId
    )

    if (exists) {
      const updated = current.filter(
        (item) => item.feeComponentId !== component.feeComponentId
      )
      form.setValue(
        `sections.${sectionIndex}.components`,
        updated,
        { shouldDirty: true }
      )
    } else {
      form.setValue(
        `sections.${sectionIndex}.components`,
        [...current, component],
        { shouldDirty: true }
      )
    }
  }

  const removeComponent = (sectionIndex: number, componentId: string) => {
    const sections = form.getValues('sections')
    const currentSection = sections[sectionIndex]

    if (!currentSection) return

    const updated = currentSection.components.filter(
      (item) => item.feeComponentId !== componentId
    )
    form.setValue(
      `sections.${sectionIndex}.components`,
      updated,
      { shouldDirty: true }
    )
  }

  const addSection = (sectionName: string = 'New Section') => {
    const sections = form.getValues('sections')
    const newSection: FeeStructureSectionFormData = {
      name: sectionName,
      components: [],
    }
    form.setValue('sections', [...sections, newSection], { shouldDirty: true })
  }

  const removeSection = (index: number) => {
    const sections = form.getValues('sections')
    const updated = sections.filter((_, i) => i !== index)
    form.setValue('sections', updated, { shouldDirty: true })
  }

  const updateSectionName = (index: number, name: string) => {
    form.setValue(`sections.${index}.name`, name, { shouldDirty: true })
  }

  const totalFee = useMemo(() => {
    const sections = form.watch('sections')
    return sections.reduce((total, section) => {

      console.log(total,section);
      
      return (
        total +
        section.components.reduce((sum, item) => sum + item.amount, 0)
      )
    }, 0)
  }, [form.watch('sections')])

  return {
    form,
    sectionsArray,
    toggleComponent,
    removeComponent,
    addSection,
    removeSection,
    updateSectionName,
    submit,
    totalFee,
    isSubmitting,
    isEditMode: mode === 'edit',
  }
}