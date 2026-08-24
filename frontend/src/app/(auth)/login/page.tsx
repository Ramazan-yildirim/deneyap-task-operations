import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <Card className="overflow-hidden py-0">
      <div className="brand-gradient h-1.5 w-full" aria-hidden />
      <CardHeader className="pt-6">
        <CardTitle className="text-xl">Hoş geldiniz</CardTitle>
        <CardDescription>
          Devam etmek için kurumsal hesabınızla giriş yapın.
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-6">
        <LoginForm />
      </CardContent>
    </Card>
  );
}
