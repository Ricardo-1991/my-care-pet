"use client";

import { useTransition, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dog, AlertCircle } from "lucide-react";
import { login, signup } from "@/actions/auth";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";

export default function LoginPage() {
    const [isPending, startTransition] = useTransition();
    const [isLoginMode, setIsLoginMode] = useState(true);
    const searchParams = useSearchParams();
    const errorMsg = searchParams.get("error");

    useEffect(() => {
        if (errorMsg) {
            toast.error(errorMsg);
        }
    }, [errorMsg]);

    // Wrappers to hook into Server Actions with transitions
    const handleAction = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        startTransition(() => {
            if (isLoginMode) {
                login(formData);
            } else {
                signup(formData);
            }
        });
    };

    return (
        <div className="min-h-[calc(100vh-140px)] flex flex-col items-center justify-center p-4 bg-neutral-50/50">
            <div className="w-full max-w-md">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                        <Dog size={24} />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">Bem-vindo ao MyCarePet</h1>
                    <p className="text-sm text-neutral-500 mt-2">
                        {isLoginMode ? "Acesse sua conta" : "Crie sua conta"} para continuar
                    </p>
                </div>

                {errorMsg && (
                    <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-md flex items-center shadow-sm border border-red-100">
                        <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
                        <span className="flex-1">{errorMsg}</span>
                    </div>
                )}

                <Tabs defaultValue="tutor" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 mb-6 h-12">
                        <TabsTrigger value="tutor" className="text-sm">Sou Tutor</TabsTrigger>
                        <TabsTrigger value="host" className="text-sm">Sou Anfitrião</TabsTrigger>
                    </TabsList>

                    {/* TUTOR TAB */}
                    <TabsContent value="tutor">
                        <Card className="border-neutral-200 shadow-sm">
                            <CardHeader>
                                <CardTitle>{isLoginMode ? 'Login do Tutor' : 'Cadastro de Tutor'}</CardTitle>
                                <CardDescription>
                                    Encontre o local ideal para o seu pet.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleAction} className="space-y-4">
                                    <input type="hidden" name="role" value="tutor" />
                                    <div className="space-y-2">
                                        <Label htmlFor="tutor-email">Email</Label>
                                        <Input id="tutor-email" name="email" type="email" placeholder="nome@exemplo.com" required />
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="tutor-password">Senha</Label>
                                            {isLoginMode && <a href="#" className="text-sm text-primary hover:underline">Esqueceu a senha?</a>}
                                        </div>
                                        <Input id="tutor-password" name="password" type="password" required />
                                    </div>
                                    <Button type="submit" className="w-full" disabled={isPending}>
                                        {isPending ? "Processando..." : (isLoginMode ? "Entrar" : "Criar Conta")}
                                    </Button>
                                </form>
                            </CardContent>
                            <CardFooter className="flex flex-col space-y-4 border-t px-6 py-4">
                                <div className="text-sm text-neutral-500 text-center">
                                    {isLoginMode ? "Não tem uma conta?" : "Já tem uma conta?"}{" "}
                                    <button onClick={() => setIsLoginMode(!isLoginMode)} className="text-primary hover:underline font-medium">
                                        {isLoginMode ? "Cadastre-se" : "Faça Login"}
                                    </button>
                                </div>
                            </CardFooter>
                        </Card>
                    </TabsContent>

                    {/* HOST TAB */}
                    <TabsContent value="host">
                        <Card className="border-neutral-200 shadow-sm">
                            <CardHeader>
                                <CardTitle>{isLoginMode ? 'Painel do Anfitrião' : 'Torne-se um Anfitrião'}</CardTitle>
                                <CardDescription>
                                    Recabece pets em casa e ganhe renda extra.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleAction} className="space-y-4">
                                    <input type="hidden" name="role" value="host" />
                                    <div className="space-y-2">
                                        <Label htmlFor="host-email">Email</Label>
                                        <Input id="host-email" name="email" type="email" placeholder="nome@exemplo.com" required />
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="host-password">Senha</Label>
                                            {isLoginMode && <a href="#" className="text-sm text-primary hover:underline">Esqueceu a senha?</a>}
                                        </div>
                                        <Input id="host-password" name="password" type="password" required />
                                    </div>
                                    <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800" disabled={isPending}>
                                        {isPending ? "Processando..." : (isLoginMode ? "Acessar Painel" : "Criar Conta de Anfitrião")}
                                    </Button>
                                </form>
                            </CardContent>
                            <CardFooter className="flex flex-col space-y-4 border-t px-6 py-4">
                                <div className="text-sm text-neutral-500 text-center">
                                    {isLoginMode ? "Ainda não hospeda?" : "Já é parceiro?"}{" "}
                                    <button onClick={() => setIsLoginMode(!isLoginMode)} className="text-primary hover:underline font-medium">
                                        {isLoginMode ? "Faça seu cadastro" : "Acesse o painel"}
                                    </button>
                                </div>
                            </CardFooter>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
