import { LoginForm } from "@/features/login/components/login-form";
import { useLogin } from "@/features/login/hooks/use-login";

export function LoginPage() {
  const { showPassword, message, submit, togglePassword, register, errors } =
    useLogin();

  return (
    <LoginForm
      showPassword={showPassword}
      message={message}
      onSubmit={submit}
      onTogglePassword={togglePassword}
      register={register}
      errors={errors}
    />
  );
}
