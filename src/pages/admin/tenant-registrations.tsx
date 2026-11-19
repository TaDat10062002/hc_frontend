import { DeleteRegistrationDialog } from "@/features/tenant-registrations/components/delete-registration-dialog";
import { ChangePackageDialog } from "@/features/tenant-registrations/components/change-package-dialog";
import { ActivateRegistrationDialog } from "@/features/tenant-registrations/components/activate-registration-dialog";
import { RegistrationFormDialog } from "@/features/tenant-registrations/components/registration-form-dialog";
import { RegistrationsListError } from "@/features/tenant-registrations/components/registrations-list-error";
import { RegistrationsTable } from "@/features/tenant-registrations/components/registrations-table";
import { RegistrationsToolbar } from "@/features/tenant-registrations/components/registrations-toolbar";
import { useRegistrationsPage } from "@/features/tenant-registrations/hooks/use-registrations-page";

export function TenantRegistrationsPage() {
  const {
    error,
    packageTarget,
    changingPackageId,
    closePackageChange,
    confirmPackageChange,
    retry,
    toolbarProps,
    tableProps,
    formProps,
    deleteProps,
    activationTarget,
    closeActivation,
    onActivated,
  } = useRegistrationsPage();
  return (
    <section
      aria-labelledby="tenant-registrations-title"
      className="w-full pb-10 pt-2"
    >
      <RegistrationsToolbar {...toolbarProps} />
      <RegistrationsListError error={error} onRetry={retry} />
      <RegistrationsTable {...tableProps} />
      {packageTarget && <ChangePackageDialog registration={packageTarget} submitting={changingPackageId !== null} onConfirm={confirmPackageChange} onClose={closePackageChange} />}
      {formProps.isOpen && <RegistrationFormDialog {...formProps} />}
      <DeleteRegistrationDialog {...deleteProps} />
      {activationTarget && (
        <ActivateRegistrationDialog
          registration={activationTarget}
          onActivated={onActivated}
          onClose={closeActivation}
        />
      )}
    </section>
  );
}
