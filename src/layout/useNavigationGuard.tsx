/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from "react";
import { useBlocker } from "react-router-dom";
import { FormikProps } from "formik";

export const useNavigationGuard = (formik: FormikProps<any>) => {
  const blocker = useCallback(() => {
    const hasUnsavedChanges =
      formik.dirty || Object.keys(formik.touched).length > 0;
    if (hasUnsavedChanges) {
      return window.confirm(
        "You have unsaved changes. Are you sure you want to leave?"
      );
    }
    return true;
  }, [formik.dirty, formik.touched]);

  useBlocker(blocker);
};
