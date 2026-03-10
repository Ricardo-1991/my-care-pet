import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dog, MapPin, Calendar, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { logout } from "@/actions/auth";

export default async function TutorDashboard() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    // Fetch User Profile
    const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

    // Fetch Bookings with Accommodation details
    const { data: bookings } = await supabase
        .from('bookings')
        .select(`
            *,
            accommodations (*)
        `)
        .eq('pet_owner_id', user.id)
        .order('created_at', { ascending: false });

    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Painel do Tutor</h1>
                    <p className="text-neutral-500 mt-1">Bem-vindo de volta! Gerencie suas viagens e seus pets.</p>
                </div>
                <Link href="/search">
                    <Button>Nova Busca de Hotel</Button>
                </Link>
            </div>

            <Tabs defaultValue="trips" className="w-full">
                <TabsList className="mb-6">
                    <TabsTrigger value="trips">Minhas Viagens</TabsTrigger>
                    <TabsTrigger value="pets">Meus Pets</TabsTrigger>
                    <TabsTrigger value="profile">Perfil</TabsTrigger>
                </TabsList>

                <TabsContent value="trips" className="space-y-6">
                    <h2 className="text-xl font-semibold mb-4">Suas Reservas</h2>

                    {(!bookings || bookings.length === 0) ? (
                        <div className="text-center py-20 bg-neutral-50 rounded-xl border border-dashed">
                            <Dog className="w-12 h-12 mx-auto text-neutral-300 mb-4" />
                            <h3 className="text-lg font-medium text-neutral-700">Você ainda não tem reservas.</h3>
                            <p className="text-neutral-500 mt-1 mb-6">Que tal encontrar o hotel ideal para o seu pet hoje?</p>
                            <Link href="/search">
                                <Button variant="outline">Buscar Hotéis</Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {bookings.map((booking: any) => {
                                const acc = booking.accommodations;
                                const isPending = booking.status === 'PENDING';
                                const checkIn = new Date(booking.check_in_date).toLocaleDateString('pt-BR');
                                const checkOut = new Date(booking.check_out_date).toLocaleDateString('pt-BR');
                                const pendingHostPayment = booking.total_price - booking.deposit_amount_paid;

                                return (
                                    <Card key={booking.id} className={`border-${isPending ? 'amber' : 'green'}-100 shadow-sm relative overflow-hidden ${isPending ? 'bg-amber-50/10' : ''}`}>
                                        <div className="absolute top-0 right-0 p-2 z-10">
                                            {isPending ? (
                                                <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center shadow-sm">
                                                    <Clock className="w-3 h-3 mr-1" /> Aguardando Anfitrião
                                                </span>
                                            ) : (
                                                <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center shadow-sm">
                                                    <CheckCircle className="w-3 h-3 mr-1" /> Confirmado
                                                </span>
                                            )}
                                        </div>

                                        <div className="h-32 bg-neutral-200 relative">
                                            {acc?.primary_photo_url ? (
                                                <img src={acc.primary_photo_url} alt="Hotel" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-neutral-400"><Dog /></div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                            <div className="absolute bottom-3 left-4 right-4 text-white">
                                                <h3 className="font-bold text-lg leading-tight line-clamp-1">{acc?.title || "Hotel Desconhecido"}</h3>
                                            </div>
                                        </div>

                                        <CardContent className="pt-4">
                                            <div className="flex items-center text-sm text-neutral-600 mb-3">
                                                <MapPin className="w-4 h-4 mr-2 text-neutral-400" />
                                                {acc?.address_city}, {acc?.address_state}
                                            </div>
                                            <div className="flex items-center text-sm font-medium mb-3">
                                                <Calendar className="w-4 h-4 mr-2 text-neutral-400" />
                                                {checkIn} até {checkOut}
                                            </div>

                                            {isPending ? (
                                                <div className="pt-4 border-t text-xs text-amber-700 text-center bg-amber-50 rounded-md p-2 mt-2">
                                                    O anfitrião tem 24h para responder, caso contrário seu sinal será estornado.
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between pt-4 border-t mt-2">
                                                    <div className="text-sm">
                                                        <span className="text-neutral-500 block text-xs">A pagar no local:</span>
                                                        <span className="font-bold text-neutral-900">R$ {pendingHostPayment.toFixed(2)}</span>
                                                    </div>
                                                    <Button size="sm" className="bg-[#25D366] hover:bg-[#128C7E] text-white">WhatsApp</Button>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="pets" className="space-y-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold">Seus Mascotes Cadastrados</h2>
                        <Button variant="outline" size="sm">+ Adicionar Pet</Button>
                    </div>

                    <Card className="max-w-md border-neutral-200">
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center text-3xl">🐶</div>
                            <div>
                                <h3 className="text-lg font-bold">Bolinha</h3>
                                <p className="text-neutral-500 text-sm">Poodle • Porte Pequeno (8kg)</p>
                                <p className="text-xs text-neutral-400 mt-1">Adicionado em 2026</p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="profile">
                    <Card className="max-w-xl">
                        <CardHeader>
                            <CardTitle>Meu Perfil</CardTitle>
                            <CardDescription>Informações básicas do Tutor</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-neutral-500">Nome:</span>
                                <span className="font-medium">{profile?.full_name || "Tutor"}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-neutral-500">Email:</span>
                                <span className="font-medium">{user.email}</span>
                            </div>
                            <div className="pt-4">
                                <form action={logout}>
                                    <Button variant="destructive" size="sm" type="submit">Sair / Logout</Button>
                                </form>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

            </Tabs>
        </div>
    );
}
