import { LoginLayout } from '@3CorpDev/storybook-components';
import type { TLogin } from '../../types/auth/login';
import { useMutation } from '@tanstack/react-query';
import { loginService } from '../../services/auth/login';
import useAuth from '../../hooks/useAuth';

export default function LoginScreen() {
  const { setLogin } = useAuth();
  const { mutate, isError, isPending } = useMutation({
    mutationFn: loginService,
    onSuccess: (response) => {
      setLogin(response);
    },
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = {
      email: e.currentTarget.email.value,
      password: e.currentTarget.password.value,
    } as TLogin;
    mutate(data);
  };
  return (
    <LoginLayout
      onSubmit={handleSubmit}
      loading={isPending}
      error={isError ? 'Verifique Email ou Senha' : ''}
    />
  );
}
