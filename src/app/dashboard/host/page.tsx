import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, MessageSquare, Check, X, ShieldCheck } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { acceptBooking, rejectBooking } from "@/actions/host";
import CreateListingForm from "@/components/CreateListingForm";

// We need a helper form component to handle the server actions gracefully
function ActionForm({ actionFn, bookingId, children }: { actionFn: (id: string) => Promise<any>, bookingId: string, children: React.ReactNode }) {
    const action = async () => {
        "use server";
        await actionFn(bookingId);
    };
    return <form action={action} className="flex-1">{children}</form>;
}

export default async function HostDashboard() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    // Checking if user has accommodations
    const { data: accommodations } = await supabase
        .from('accommodations')
        .select('*')
        .eq('host_id', user.id);

    const hasAccommodation = accommodations && accommodations.length > 0;
    const accommodationIds = hasAccommodation ? accommodations.map(a => a.id) : [];

    // Fetching bookings for those accommodations
    let bookings: any[] = [];
    if (hasAccommodation) {
        const { data } = await supabase
            .from('bookings')
            .select(`
                *,
                accommodations (title),
                users!bookings_pet_owner_id_fkey (full_name)
            `)
            .in('accommodation_id', accommodationIds)
            .order('created_at', { ascending: false });

        if (data) bookings = data;
    }

    const pendingBookings = bookings.filter(b => b.status === 'PENDING');
    const confirmedBookings = bookings.filter(b => b.status === 'CONFIRMED');

    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Painel do Anfitrião</h1>
                    <p className="text-neutral-500 mt-1">Gerencie seu espaço e receba novos hóspedes.</p>
                </div>
            </div>

            <Tabs defaultValue="inbox" className="w-full">
                <TabsList className="mb-6">
                    <TabsTrigger value="inbox" className="relative">
                        Inbox de Pedidos
                        {pendingBookings.length > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                            </span>
                        )}
                    </TabsTrigger>
                    <TabsTrigger value="calendar">Calendário</TabsTrigger>
                    <TabsTrigger value="listing">Meus Anúncios</TabsTrigger>
                </TabsList>

                <TabsContent value="inbox" className="space-y-6">
                    <h2 className="text-xl font-semibold mb-4">Solicitações de Reserva</h2>

                    {!hasAccommodation ? (
                        <div className="text-center py-12 bg-neutral-50 rounded-xl border">
                            <ShieldCheck className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-neutral-700">Você ainda não tem anúncios.</h3>
                            <p className="text-neutral-500 mt-1">Crie um anúncio para começar a receber pedidos.</p>
                        </div>
                    ) : bookings.length === 0 ? (
                        <div className="text-center py-12 bg-neutral-50 rounded-xl border">
                            <h3 className="text-lg font-medium text-neutral-700">Inbox Vazia</h3>
                            <p className="text-neutral-500 mt-1">Nenhum pedido de reserva no momento.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Render Pending Requests */}
                            {pendingBookings.map((b) => (
                                <Card key={b.id} className="border-primary/20 shadow-md">
                                    <CardHeader className="bg-primary/5 pb-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <CardTitle className="text-lg text-primary mb-1">Novo Pedido: {b.accommodations.title}</CardTitle>
                                                <CardDescription>
                                                    De: {b.users?.full_name || "Tutor"}
                                                </CardDescription>
                                            </div>
                                            <div className="text-right">
                                                <span className="block text-2xl font-bold text-neutral-900">R$ {b.total_price}</span>
                                                <span className="text-xs text-neutral-500">Valor Total</span>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-4 text-sm text-neutral-600">
                                        <div className="flex items-center mb-3 text-neutral-900 font-medium">
                                            <Calendar className="w-4 h-4 mr-2" />
                                            {new Date(b.check_in_date).toLocaleDateString()} - {new Date(b.check_out_date).toLocaleDateString()}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 p-2 rounded">
                                            <ShieldCheck className="w-4 h-4 text-green-600" /> Sinal de R$ {b.deposit_amount_paid} já garantido na plataforma.
                                        </div>
                                    </CardContent>
                                    <CardFooter className="flex gap-3 pt-0">
                                        <ActionForm actionFn={acceptBooking} bookingId={b.id}>
                                            <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
                                                <Check className="w-4 h-4 mr-2" /> Aceitar
                                            </Button>
                                        </ActionForm>
                                        <ActionForm actionFn={rejectBooking} bookingId={b.id}>
                                            <Button type="submit" variant="outline" className="w-full text-red-600 hover:bg-red-50 hover:text-red-700">
                                                <X className="w-4 h-4 mr-2" /> Recusar
                                            </Button>
                                        </ActionForm>
                                    </CardFooter>
                                </Card>
                            ))}

                            {/* Render Confirmed/Other Bookings */}
                            {confirmedBookings.map((b) => (
                                <Card key={b.id} className="border-neutral-200">
                                    <CardHeader className="pb-2">
                                        <div className="flex justify-between items-start">
                                            <CardTitle className="text-base font-semibold">{b.accommodations.title}</CardTitle>
                                            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-medium">Confirmada</span>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="text-sm">
                                        <p className="text-neutral-500 mb-2">Check-in: {new Date(b.check_in_date).toLocaleDateString()}</p>
                                        <p className="text-sm font-medium mb-2">Tutor: {b.users?.full_name}</p>
                                        <div className="flex justify-between border-t border-b py-2 mb-4 mt-2">
                                            <span className="text-neutral-500">Tutor vai pagar no local:</span>
                                            <span className="font-bold cursor-help" title={`Total: ${b.total_price} - Sinal: ${b.deposit_amount_paid}`}>
                                                R$ {(b.total_price - b.deposit_amount_paid).toFixed(2)}
                                            </span>
                                        </div>
                                        <Button variant="secondary" className="w-full text-green-700 bg-green-50 hover:bg-green-100">
                                            <MessageSquare className="w-4 h-4 mr-2" /> Combinar Entrega no WhatsApp
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="listing" className="space-y-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold">Seus Espaços</h2>
                    </div>

                    {hasAccommodation ? (
                        <div className="space-y-6">
                            <div className="space-y-4">
                                {accommodations.map(acc => (
                                    <Card key={acc.id}>
                                        <CardHeader>
                                            <CardTitle>{acc.title}</CardTitle>
                                            <CardDescription>{acc.address_city}, {acc.address_state}</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-neutral-500">Você possui um anúncio rodando. No MVP, edições completas não estão habilitadas na interface da aplicação.</p>
                                        </CardContent>
                                        <CardFooter>
                                            <Button variant="destructive" size="sm">Pausar Anúncio</Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>

                            <Card>
                                <CardContent className="pt-6">
                                    <CreateListingForm />
                                </CardContent>
                            </Card>
                        </div>
                    ) : (
                        <Card className="text-center py-12">
                            <CardContent>
                                <ShieldCheck className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                                <h2 className="text-xl font-bold mb-2">Você ainda não tem anúncios</h2>
                                <p className="text-neutral-500 mb-6 max-w-sm mx-auto">Comece a hospedar pets na sua casa agora mesmo para garantir uma renda extra.</p>

                                <CreateListingForm />

                                <div className="mt-8 pt-8 border-t flex flex-col items-center">
                                    <p className="text-sm text-neutral-400 mb-3">Ou para testes rápidos do MVP:</p>
                                    <form action={async () => {
                                        "use server";
                                        const { seedMockData } = await import('@/actions/seed');
                                        await seedMockData();
                                        redirect("/dashboard/host");
                                    }}>
                                        <Button type="submit" variant="secondary" size="sm">Gerar Hotéis de Teste no Banco</Button>
                                    </form>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>

            </Tabs>
        </div>
    );
}
