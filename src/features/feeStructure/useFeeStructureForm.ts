// src/features/feeStructure/useFeeStructureForm.ts

import { useEffect, useMemo, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { createFeeStructure, updateFeeStructure } from "./feeStructure.api";
import type {
  FeeStructureBuilderFormValues,
  FeeStructureDetails,
  FeeStructureFormComponentSelection,
  FeeStructureSectionFormData,
} from "./feeStructure.types";

type Params = {
  mode: "create" | "edit";
  initialData?: FeeStructureDetails;
  feeStructureId?: string;
  onSuccess?: (data: FeeStructureDetails) => void;
};

const defaultValues: FeeStructureBuilderFormValues = {
  applicabilityType: "CLASS",
  classId: "",
  frequency: "ANNUAL",
  installmentAllowed: false,
  installmentCount: 1,
  status: "DRAFT",
  sections: [{ name: "General Fees", components: [] }],
  notes: "",
};

function mapDetails(data: FeeStructureDetails): FeeStructureBuilderFormValues {
  return {
    applicabilityType: data.applicabilityType,
    classId:
      typeof data.classId === "object"
        ? (data.classId as { _id: string })?._id?.toString()
        : (data.classId ?? ""),
    frequency: data.frequency,
    installmentAllowed: data.installmentAllowed ?? false,
    installmentCount: data.installmentCount ?? 1,
    dueDate: data.dueDate,
    status: data.status,
    notes: data.notes,
    studentIds: data.studentIds ? Array.isArray(data.studentIds) ? data.studentIds.map(s => typeof s === 'string' ? s : s._id) : [] : [],
    sections: [
      {
        name: "General Fees",
        components: (data.components ?? []).map((c) => ({
          feeComponentId: c.feeComponentId,
          componentName: c.componentName,
          amount: c.amount,
          isOptional: c.isOptional,
        })),
      },
    ],
  };
}

export function useFeeStructureForm({
  mode,
  initialData,
  feeStructureId,
  onSuccess,
}: Params) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formDefaults = useMemo(() => {
    if (mode === "edit" && initialData) return mapDetails(initialData);
    return defaultValues;
  }, [initialData, mode]);

  const form = useForm<FeeStructureBuilderFormValues>({
    defaultValues: formDefaults,
    mode: "onChange",
  });

  const sectionsArray = useFieldArray({
    control: form.control,
    name: "sections",
  });

  useEffect(() => {
    form.reset(formDefaults);
  }, [formDefaults, form]);

  // selectedStudentIds — caller (Builder) se aayega
  const submit = async (selectedStudentIds: string[] = []) => {
    const values = form.getValues();

    // Validation guards
    if (values.applicabilityType === "CLASS" && !values.classId) return;
    if (
      values.applicabilityType === "STUDENT" &&
      selectedStudentIds.length === 0
    )
      return;
    if (values.sections.every((s) => s.components.length === 0)) return;

    const components = values.sections.flatMap((section) =>
      section.components.map((c, index) => ({
        feeComponentId: c.feeComponentId,
        amount: c.amount,
        isOptional: c.isOptional,
        displayOrder: index,
      })),
    );

    const payload =
      values.applicabilityType === "STUDENT"
        ? {
            applicabilityType: values.applicabilityType,
            studentIds: selectedStudentIds,
            frequency: values.frequency,
            installmentAllowed: values.installmentAllowed,
            installmentCount: values.installmentCount,
            dueDate: values.dueDate,
            status: values.status,
            components,
            notes: values.notes,
          }
        : {
            applicabilityType: values.applicabilityType,
            classId: values.classId,
            frequency: values.frequency,
            installmentAllowed: values.installmentAllowed,
            installmentCount: values.installmentCount,
            dueDate: values.dueDate,
            status: values.status,
            components,
            notes: values.notes,
          };

    try {
      setIsSubmitting(true);
      if (mode === "create") {
        const res = await createFeeStructure(payload);
        onSuccess?.(res);
      } else {
        if (!feeStructureId) throw new Error("feeStructureId required");
        const res = await updateFeeStructure(feeStructureId, payload);
        onSuccess?.(res);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleComponent = (
    sectionIndex: number,
    component: FeeStructureFormComponentSelection,
  ) => {
    const sections = form.getValues("sections");
    const current = sections[sectionIndex];
    if (!current) return;
    const exists = current.components.find(
      (c) => c.feeComponentId === component.feeComponentId,
    );
    form.setValue(
      `sections.${sectionIndex}.components`,
      exists
        ? current.components.filter(
            (c) => c.feeComponentId !== component.feeComponentId,
          )
        : [...current.components, component],
      { shouldDirty: true },
    );
  };

  const removeComponent = (sectionIndex: number, componentId: string) => {
    const sections = form.getValues("sections");
    const current = sections[sectionIndex];
    if (!current) return;
    form.setValue(
      `sections.${sectionIndex}.components`,
      current.components.filter((c) => c.feeComponentId !== componentId),
      { shouldDirty: true },
    );
  };

  const addSection = (sectionName = "New Section") => {
    const sections = form.getValues("sections");
    const newSection: FeeStructureSectionFormData = {
      name: sectionName,
      components: [],
    };
    form.setValue("sections", [...sections, newSection], { shouldDirty: true });
  };

  const removeSection = (index: number) => {
    form.setValue(
      "sections",
      form.getValues("sections").filter((_, i) => i !== index),
      { shouldDirty: true },
    );
  };

  const updateSectionName = (index: number, name: string) => {
    form.setValue(`sections.${index}.name`, name, { shouldDirty: true });
  };

  const totalFee = useMemo(() => {
    const sections = form.watch("sections");
    return sections.reduce(
      (total, section) =>
        total + section.components.reduce((sum, item) => sum + item.amount, 0),
      0,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.watch("sections")]);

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
    isEditMode: mode === "edit",
  };
}
