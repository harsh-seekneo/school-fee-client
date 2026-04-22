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
} from './feeStructure.types'

type Params = {
  mode: 'create' | 'edit'
  initialData?: FeeStructureDetails
  feeStructureId?: string
  onSuccess?: (data: FeeStructureDetails) => void
}

const defaultValues: FeeStructureBuilderFormValues = {
  assignMode: 'CLASS',
  academicSessionId: '',
  classId: '',
  studentIds: [],
  selectedComponents: [],
  status: 'DRAFT',
}

function mapDetails(data: FeeStructureDetails): FeeStructureBuilderFormValues {
  return {
    assignMode: data.assignMode,
    academicSessionId: data.academicSessionId,
    classId: data.classId,
    studentIds: data.studentIds ?? [],
    selectedComponents: data.components,
    status: data.status,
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

  const selectedComponentsArray = useFieldArray({
    control: form.control,
    name: 'selectedComponents',
  })

  useEffect(() => {
    form.reset(formDefaults)
  }, [formDefaults])

  const submit = async () => {
    const values = form.getValues()

    if (!values.academicSessionId || !values.classId) return
    if (values.selectedComponents.length === 0) return

    try {
      setIsSubmitting(true)

      if (mode === 'create') {
        const res = await createFeeStructure(values)
        onSuccess?.(res)
      } else {
        if (!feeStructureId) throw new Error('ID required')

        const res = await updateFeeStructure(feeStructureId, values)
        onSuccess?.(res)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleComponent = (component: FeeStructureFormComponentSelection) => {
    const current = form.getValues('selectedComponents')

    const exists = current.find(
      (item) => item.feeComponentId === component.feeComponentId
    )

    if (exists) {
      form.setValue(
        'selectedComponents',
        current.filter(
          (item) => item.feeComponentId !== component.feeComponentId
        ),
        { shouldDirty: true }
      )
    } else {
      form.setValue('selectedComponents', [...current, component], {
        shouldDirty: true,
      })
    }
  }

  const removeComponent = (id: string) => {
    const current = form.getValues('selectedComponents')
    form.setValue(
      'selectedComponents',
      current.filter((item) => item.feeComponentId !== id),
      { shouldDirty: true }
    )
  }

  const totalFee = useMemo(() => {
    return form
      .watch('selectedComponents')
      .reduce((sum, item) => sum + item.amount, 0)
  }, [form.watch('selectedComponents')])

  return {
    form,
    selectedComponentsArray,
    toggleComponent,
    removeComponent,
    submit,
    totalFee,
    isSubmitting,
    isEditMode: mode === 'edit',
  }
}